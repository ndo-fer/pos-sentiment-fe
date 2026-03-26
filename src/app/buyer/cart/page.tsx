"use client";

import { useCart } from "@/contexts/cart-context";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductImage } from "@/components/ui/product-image";
import { Separator } from "@/components/ui/separator";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function BuyerCartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, cartTotal } =
    useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    getUser();
  }, [supabase]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const handleCheckout = async () => {
    if (!userId) {
      toast.error("Anda perlu login untuk checkout");
      return;
    }
    if (items.length === 0) return;

    setIsCheckingOut(true);
    try {
      // Calculate total
      const totalAmount = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );

      // Create transaction
      const { data: transaction, error: txError } = await supabase
        .from("transactions")
        .insert({
          buyer_id: userId,
          total_amount: totalAmount,
          status: "pending",
        })
        .select("id")
        .single();

      if (txError) throw txError;

      // Create transaction items
      const txItems = items.map((item) => ({
        transaction_id: transaction.id,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price,
        subtotal: item.product.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from("transaction_items")
        .insert(txItems);

      if (itemsError) throw itemsError;

      clearCart();
      toast.success("Pesanan berhasil dibuat! Menunggu konfirmasi admin.");
      router.push("/buyer/orders");
    } catch (error: unknown) {
      toast.error(
        `Checkout gagal: ${
          error instanceof Error ? error.message : "Terjadi kesalahan"
        }`
      );
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Keranjang</h1>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <p className="text-lg font-medium text-muted-foreground">
            Keranjang kosong
          </p>
          <p className="text-sm text-muted-foreground/70 mb-4">
            Tambahkan produk dari katalog untuk mulai belanja
          </p>
          <Button variant="outline" onClick={() => router.push("/buyer/products")}>
            Lihat Produk
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Keranjang</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <Card key={item.product.id} className="p-4">
              <div className="flex gap-4">
                {/* Image */}
                <ProductImage
                  src={item.product.image_url}
                  alt={item.product.name}
                  sizes="80px"
                  wrapperClassName="h-20 w-20 shrink-0 rounded-lg"
                />

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm truncate">
                    {item.product.name}
                  </h3>
                  <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold">
                    {formatPrice(item.product.price)}
                  </p>

                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1)
                      }
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="text-sm font-medium w-8 text-center">
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.product.stock}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive ml-auto"
                      onClick={() => removeFromCart(item.product.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Subtotal */}
                <div className="text-right shrink-0">
                  <p className="font-semibold text-sm">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div>
          <Card className="p-5 sticky top-20">
            <h2 className="font-semibold text-lg mb-4">Ringkasan Pesanan</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Total ({items.length} item)
                </span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-blue-600 dark:text-blue-400">
                {formatPrice(cartTotal)}
              </span>
            </div>
            <Button
              className="w-full mt-4"
              size="lg"
              onClick={handleCheckout}
              disabled={isCheckingOut}
            >
              {isCheckingOut && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Checkout
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
