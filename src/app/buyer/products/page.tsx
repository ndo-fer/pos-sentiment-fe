import { createClient } from "@/lib/supabase/server";
import { ProductCatalog } from "@/components/buyer/product-catalog";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  getPaginationRange,
  getSearchParam,
  parsePageParam,
  resolveSearchParams,
  type SearchParamMap,
} from "@/lib/pagination";

const PAGE_SIZE = 12;

export default async function BuyerProductsPage({
  searchParams,
}: {
  searchParams?: SearchParamMap | Promise<SearchParamMap>;
}) {
  const params = await resolveSearchParams(searchParams);
  const page = parsePageParam(getSearchParam(params, "page"));
  const searchQuery = getSearchParam(params, "q")?.trim() ?? "";
  const categoryFilter = getSearchParam(params, "category") ?? "all";
  const { from, to } = getPaginationRange(page, PAGE_SIZE);
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (searchQuery) {
    query = query.ilike("name", `%${searchQuery}%`);
  }

  if (categoryFilter !== "all") {
    query = query.eq("category", categoryFilter);
  }

  const [{ data: products, error, count }, categoriesRes] = await Promise.all([
    query.range(from, to),
    supabase
      .from("products")
      .select("category")
      .eq("is_active", true),
  ]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">
          Gagal memuat produk: {error.message}
        </p>
      </div>
    );
  }

  const categoryOptions = Array.from(
    new Set(
      (categoriesRes.data ?? [])
        .map((product) => product.category)
        .filter((category): category is string => Boolean(category))
    )
  ).sort((a, b) => a.localeCompare(b, "id-ID"));

  const totalCount = count ?? 0;
  const productItems = products ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Katalog Produk</h1>
        <p className="text-muted-foreground text-sm">
          {totalCount} produk tersedia
        </p>
      </div>

      <ProductCatalog
        key={`${searchQuery}:${categoryFilter}`}
        products={productItems}
        categories={categoryOptions}
        searchQuery={searchQuery}
        categoryFilter={categoryFilter}
        totalCount={totalCount}
      />

      <PaginationControls
        pathname="/buyer/products"
        query={{
          q: searchQuery || undefined,
          category: categoryFilter !== "all" ? categoryFilter : undefined,
        }}
        currentItems={productItems.length}
        currentPage={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
      />
    </div>
  );
}
