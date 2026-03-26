"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ProductImage } from "@/components/ui/product-image";
import { ProductDialog } from "./product-dialog";
import { DeleteProductDialog } from "./delete-product-dialog";
import { Pencil, Package } from "lucide-react";
import type { Product } from "@/types/database";

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

interface ProductsTableProps {
  categories: string[];
  products: Product[];
}

export function ProductsTable({ categories, products }: ProductsTableProps) {
  const router = useRouter();
  const supabase = createClient();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggleActive = async (product: Product) => {
    setTogglingId(product.id);
    try {
      const { error } = await supabase
        .from("products")
        .update({ is_active: !product.is_active })
        .eq("id", product.id);
      if (error) throw error;
      toast.success(
        product.is_active ? "Produk dinonaktifkan" : "Produk diaktifkan"
      );
      router.refresh();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah status"
      );
    } finally {
      setTogglingId(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <Package className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-1">Belum ada produk</h3>
        <p className="text-muted-foreground text-sm mb-4">
          Mulai dengan menambahkan produk pertama Anda.
        </p>
        <ProductDialog categories={categories} />
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead className="text-right">Harga</TableHead>
            <TableHead className="text-right">Stok</TableHead>
            <TableHead className="text-center">Aktif</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    sizes="40px"
                    wrapperClassName="h-10 w-10 shrink-0 rounded-lg border"
                    fallbackClassName="bg-muted"
                    iconClassName="h-5 w-5 text-muted-foreground"
                  />
                  <div>
                    <p className="font-medium">{product.name}</p>
                    {product.description && (
                      <p className="text-xs text-muted-foreground overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px]">
                        {product.description}
                      </p>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                {product.category ? (
                  <Badge variant="secondary">{product.category}</Badge>
                ) : (
                  <span className="text-muted-foreground text-sm">-</span>
                )}
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatRupiah(product.price)}
              </TableCell>
              <TableCell className="text-right">
                <span
                  className={
                    product.stock <= 0
                      ? "text-destructive font-medium"
                      : product.stock <= 10
                      ? "text-yellow-600 font-medium"
                      : ""
                  }
                >
                  {product.stock}
                </span>
              </TableCell>
              <TableCell className="text-center">
                <Switch
                  checked={product.is_active}
                  onCheckedChange={() => handleToggleActive(product)}
                  disabled={togglingId === product.id}
                  size="sm"
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <ProductDialog
                    categories={categories}
                    product={product}
                    trigger={
                      <Button variant="ghost" size="icon-sm">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    }
                  />
                  <DeleteProductDialog product={product} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
