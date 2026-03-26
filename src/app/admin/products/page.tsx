import { createClient } from "@/lib/supabase/server";
import { ProductDialog } from "@/components/admin/product-dialog";
import { ProductsTable } from "@/components/admin/products-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  getPaginationRange,
  getSearchParam,
  parsePageParam,
  resolveSearchParams,
  type SearchParamMap,
} from "@/lib/pagination";

const PAGE_SIZE = 10;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: SearchParamMap | Promise<SearchParamMap>;
}) {
  const params = await resolveSearchParams(searchParams);
  const page = parsePageParam(getSearchParam(params, "page"));
  const { from, to } = getPaginationRange(page, PAGE_SIZE);
  const supabase = await createClient();
  const [{ data: products, error, count }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to),
    supabase
      .from("product_categories")
      .select("name")
      .order("name", { ascending: true }),
  ]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">Gagal memuat produk: {error.message}</p>
      </div>
    );
  }

  const totalCount = count ?? 0;
  const productItems = products ?? [];
  const categoryOptions = (categories ?? []).map((category) => category.name);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kelola Produk</h1>
          <p className="text-muted-foreground text-sm">
            {totalCount} produk terdaftar
          </p>
        </div>
        <ProductDialog categories={categoryOptions} />
      </div>

      <ProductsTable categories={categoryOptions} products={productItems} />

      <PaginationControls
        pathname="/admin/products"
        currentItems={productItems.length}
        currentPage={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
      />
    </div>
  );
}
