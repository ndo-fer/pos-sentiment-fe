import { createClient } from "@/lib/supabase/server";
import { CategoryDialog } from "@/components/admin/category-dialog";
import {
  CategoriesTable,
  type CategoryTableItem,
} from "@/components/admin/categories-table";

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const [{ data: categories, error }, { data: products, error: productsError }] =
    await Promise.all([
      supabase
        .from("product_categories")
        .select("*")
        .order("name", { ascending: true }),
      supabase.from("products").select("category"),
    ]);

  if (error || productsError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">
          Gagal memuat kategori: {error?.message ?? productsError?.message}
        </p>
      </div>
    );
  }

  const productCountByCategory = new Map<string, number>();

  for (const product of products ?? []) {
    if (!product.category) {
      continue;
    }

    productCountByCategory.set(
      product.category,
      (productCountByCategory.get(product.category) ?? 0) + 1
    );
  }

  const categoryItems: CategoryTableItem[] = (categories ?? []).map((category) => ({
    ...category,
    productCount: productCountByCategory.get(category.name) ?? 0,
  }));

  const usedCategoryCount = categoryItems.filter(
    (category) => category.productCount > 0
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kelola Kategori</h1>
          <p className="text-sm text-muted-foreground">
            {categoryItems.length} kategori master terdaftar, {usedCategoryCount} sedang dipakai produk.
          </p>
        </div>
        <CategoryDialog />
      </div>

      <CategoriesTable categories={categoryItems} />
    </div>
  );
}
