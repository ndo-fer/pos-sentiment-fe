import { createClient } from "@/lib/supabase/server";
import { ProductDialog } from "@/components/admin/product-dialog";
import { ProductsTable } from "@/components/admin/products-table";
import { Package } from "lucide-react";

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">Gagal memuat produk: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kelola Produk</h1>
          <p className="text-muted-foreground text-sm">
            {products?.length ?? 0} produk terdaftar
          </p>
        </div>
        <ProductDialog />
      </div>

      <ProductsTable products={products ?? []} />
    </div>
  );
}
