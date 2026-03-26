import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderItemReview } from "@/components/buyer/order-item-review";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Menunggu", variant: "secondary" },
  accepted: { label: "Diterima", variant: "default" },
  rejected: { label: "Ditolak", variant: "destructive" },
};

interface OrderDetailProduct {
  id: string;
  name: string;
  price: number;
}

interface OrderDetailItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  products: OrderDetailProduct | OrderDetailProduct[] | null;
}

interface OrderDetailTransaction {
  id: string;
  total_amount: number;
  status: "pending" | "accepted" | "rejected";
  admin_notes: string | null;
  created_at: string;
  transaction_items: OrderDetailItem[];
}

function pickFirst<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value;
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return notFound();

  const { data: transaction, error } = await supabase
    .from("transactions")
    .select("*, transaction_items(*, products(id, name, price))")
    .eq("id", id)
    .eq("buyer_id", user.id)
    .single();

  if (error || !transaction) return notFound();

  // Fetch existing reviews for this transaction by this buyer
  const { data: reviews } = await supabase
    .from("reviews")
    .select("product_id")
    .eq("transaction_id", id)
    .eq("buyer_id", user.id);

  const reviewedProductIds = new Set(reviews?.map((r) => r.product_id) ?? []);

  const tx = transaction as OrderDetailTransaction;
  const status = statusConfig[tx.status] ?? statusConfig.pending;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/buyer/orders">
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Detail Pesanan</h1>
          <p className="text-muted-foreground text-sm">
            {formatDate(tx.created_at)}
          </p>
        </div>
      </div>

      {/* Status + Notes */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium">Status</span>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
        {tx.admin_notes && (
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Catatan Admin</p>
            <p className="text-sm">{tx.admin_notes}</p>
          </div>
        )}
      </Card>

      {/* Items */}
      <Card className="p-5">
        <h2 className="font-semibold mb-4">Item Pesanan</h2>
        <div className="space-y-3">
          {tx.transaction_items?.map((item) => {
            const productName = pickFirst(item.products)?.name ?? "Produk";
            const isReviewed = reviewedProductIds.has(item.product_id);

            return (
              <div key={item.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">{productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.quantity} × {formatPrice(item.unit_price)}
                    </p>
                  </div>
                  <p className="font-semibold text-sm shrink-0">
                    {formatPrice(item.subtotal)}
                  </p>
                </div>

                {/* Review button for accepted orders */}
                {tx.status === "accepted" && (
                  <OrderItemReview
                    productId={item.product_id}
                    productName={productName}
                    transactionId={tx.id}
                    buyerId={user.id}
                    isReviewed={isReviewed}
                  />
                )}

                <Separator className="mt-3" />
              </div>
            );
          })}
        </div>

        <div className="flex justify-between items-center mt-4 pt-2">
          <span className="font-semibold">Total</span>
          <span className="font-bold text-lg text-blue-600 dark:text-blue-400">
            {formatPrice(tx.total_amount)}
          </span>
        </div>
      </Card>
    </div>
  );
}
