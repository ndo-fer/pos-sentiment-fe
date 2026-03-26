import {
  ReviewExplorer,
  type ReviewItem,
} from "@/components/admin/review-explorer";
import { createClient } from "@/lib/supabase/server";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  getPaginationRange,
  getSearchParam,
  parsePageParam,
  resolveSearchParams,
  type SearchParamMap,
} from "@/lib/pagination";

const PAGE_SIZE = 10;
const validSentiments = ["positive", "neutral", "negative"] as const;
type ReviewSentiment = (typeof validSentiments)[number];

function isReviewSentiment(value: string): value is ReviewSentiment {
  return validSentiments.includes(value as ReviewSentiment);
}

interface ReviewQueryRow {
  id: string;
  rating: number;
  comment: string;
  sentiment: "positive" | "neutral" | "negative" | null;
  sentiment_score: number | null;
  created_at: string;
  products:
    | {
        id: string;
        name: string;
        category: string | null;
      }
    | {
        id: string;
        name: string;
        category: string | null;
      }[]
    | null;
  profiles:
    | {
        full_name: string;
      }
    | {
        full_name: string;
      }[]
    | null;
}

function pickFirst<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams?: SearchParamMap | Promise<SearchParamMap>;
}) {
  const params = await resolveSearchParams(searchParams);
  const page = parsePageParam(getSearchParam(params, "page"));
  const searchQuery = getSearchParam(params, "q")?.trim() ?? "";
  const productFilter = getSearchParam(params, "product") ?? "all";
  const sentimentFilter = getSearchParam(params, "sentiment") ?? "all";
  const ratingFilter = getSearchParam(params, "rating") ?? "all";
  const ratingNumber = ratingFilter !== "all" ? Number(ratingFilter) : null;
  const { from, to } = getPaginationRange(page, PAGE_SIZE);

  const supabase = await createClient();

  let query = supabase
    .from("reviews")
    .select(
      "id, rating, comment, sentiment, sentiment_score, created_at, products(id, name, category), profiles(full_name)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (productFilter !== "all") {
    query = query.eq("product_id", productFilter);
  }

  if (sentimentFilter === "unanalyzed") {
    query = query.is("sentiment", null);
  } else if (isReviewSentiment(sentimentFilter)) {
    query = query.eq("sentiment", sentimentFilter);
  }

  if (ratingNumber && ratingNumber >= 1 && ratingNumber <= 5) {
    query = query.eq("rating", ratingNumber);
  }

  if (searchQuery) {
    query = query.ilike("comment", `%${searchQuery}%`);
  }

  const [{ data, error, count }, productsRes] = await Promise.all([
    query.range(from, to),
    supabase.from("products").select("id, name, category").order("name"),
  ]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">Gagal memuat review: {error.message}</p>
      </div>
    );
  }

  const totalCount = count ?? 0;
  const reviews = ((data ?? []) as ReviewQueryRow[])
    .map<ReviewItem | null>((row) => {
      const product = pickFirst(row.products);
      const profile = pickFirst(row.profiles);

      if (!product) {
        return null;
      }

      return {
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        sentiment: row.sentiment,
        sentimentScore: row.sentiment_score,
        createdAt: row.created_at,
        productId: product.id,
        productName: product.name,
        productCategory: product.category,
        buyerName: profile?.full_name || "Pembeli",
      };
    })
    .filter((review): review is ReviewItem => review !== null);

  const productOptions = (productsRes.data ?? []).map((product) => ({
    id: product.id,
    name: product.name,
    category: product.category,
  }));

  return (
    <div className="space-y-6">
      <ReviewExplorer
        key={`${searchQuery}:${productFilter}:${sentimentFilter}:${ratingFilter}`}
        reviews={reviews}
        productOptions={productOptions}
        filters={{
          searchQuery,
          productFilter,
          sentimentFilter,
          ratingFilter,
        }}
        totalCount={totalCount}
      />

      <PaginationControls
        pathname="/admin/reviews"
        query={{
          q: searchQuery || undefined,
          product: productFilter !== "all" ? productFilter : undefined,
          sentiment: sentimentFilter !== "all" ? sentimentFilter : undefined,
          rating: ratingFilter !== "all" ? ratingFilter : undefined,
        }}
        currentItems={reviews.length}
        currentPage={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
      />
    </div>
  );
}
