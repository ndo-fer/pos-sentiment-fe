import { createClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BrainCircuit,
  MessageSquareText,
  Star,
  ThumbsUp,
  TriangleAlert,
} from "lucide-react";
import {
  SentimentCharts,
  type RatingChartDatum,
  type SentimentChartDatum,
} from "@/components/admin/sentiment-charts";

type SentimentValue = "positive" | "neutral" | "negative" | null;

interface ReviewQueryRow {
  id: string;
  rating: number;
  comment: string;
  sentiment: SentimentValue;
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

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  sentiment: SentimentValue;
  sentimentScore: number | null;
  createdAt: string;
  productId: string;
  productName: string;
  productCategory: string | null;
  buyerName: string;
}

interface ProductInsight {
  productId: string;
  productName: string;
  category: string | null;
  reviewCount: number;
  averageRating: number;
  averageConfidence: number | null;
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
  dominantSentiment: Exclude<SentimentValue, null>;
}

const sentimentConfig: Record<
  Exclude<SentimentValue, null>,
  { label: string; badgeVariant: "default" | "secondary" | "destructive" }
> = {
  positive: { label: "Positif", badgeVariant: "default" },
  neutral: { label: "Netral", badgeVariant: "secondary" },
  negative: { label: "Negatif", badgeVariant: "destructive" },
};

const sentimentColors: Record<Exclude<SentimentValue, null>, string> = {
  positive: "oklch(0.72 0.19 155)",
  neutral: "oklch(0.72 0.04 240)",
  negative: "oklch(0.65 0.2 25)",
};

const ratingColors = [
  "oklch(0.64 0.16 25)",
  "oklch(0.68 0.13 45)",
  "oklch(0.73 0.12 80)",
  "oklch(0.72 0.18 155)",
  "oklch(0.65 0.18 250)",
];

function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

function formatRating(value: number) {
  return value.toFixed(1);
}

function formatConfidence(value: number | null) {
  if (value === null) return "-";
  return `${Math.round(value * 100)}%`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function truncateComment(value: string, maxLength = 120) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength).trimEnd()}...`;
}

function pickFirst<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value;
}

function dominantSentimentFromCounts(item: {
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
}): Exclude<SentimentValue, null> {
  const counts: Array<[Exclude<SentimentValue, null>, number]> = [
    ["positive", item.positiveCount],
    ["neutral", item.neutralCount],
    ["negative", item.negativeCount],
  ];

  counts.sort((a, b) => b[1] - a[1]);
  return counts[0]?.[0] ?? "neutral";
}

export default async function AdminSentimentPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, comment, sentiment, sentiment_score, created_at, products(id, name, category), profiles(full_name)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">
          Gagal memuat analisis sentimen: {error.message}
        </p>
      </div>
    );
  }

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
    .filter((item): item is ReviewItem => item !== null);

  const totalReviews = reviews.length;
  const positiveCount = reviews.filter((item) => item.sentiment === "positive")
    .length;
  const neutralCount = reviews.filter((item) => item.sentiment === "neutral")
    .length;
  const negativeCount = reviews.filter((item) => item.sentiment === "negative")
    .length;
  const averageRating =
    totalReviews > 0
      ? reviews.reduce((sum, item) => sum + item.rating, 0) / totalReviews
      : 0;

  const reviewsWithConfidence = reviews.filter(
    (item) => item.sentimentScore !== null
  );
  const averageConfidence =
    reviewsWithConfidence.length > 0
      ? reviewsWithConfidence.reduce(
          (sum, item) => sum + (item.sentimentScore ?? 0),
          0
        ) / reviewsWithConfidence.length
      : null;

  const sentimentDistribution: SentimentChartDatum[] = [
    {
      key: "positive",
      label: "Positif",
      value: positiveCount,
      fill: sentimentColors.positive,
    },
    {
      key: "neutral",
      label: "Netral",
      value: neutralCount,
      fill: sentimentColors.neutral,
    },
    {
      key: "negative",
      label: "Negatif",
      value: negativeCount,
      fill: sentimentColors.negative,
    },
  ];

  const ratingDistribution: RatingChartDatum[] = [1, 2, 3, 4, 5].map(
    (rating, index) => ({
      label: `${rating}★`,
      value: reviews.filter((item) => item.rating === rating).length,
      fill: ratingColors[index],
    })
  );

  const productInsightMap = new Map<
    string,
    ProductInsight & {
      ratingTotal: number;
      confidenceTotal: number;
      confidenceCount: number;
    }
  >();

  for (const review of reviews) {
    const existing = productInsightMap.get(review.productId);

    if (existing) {
      existing.reviewCount += 1;
      existing.ratingTotal += review.rating;
      existing.positiveCount += review.sentiment === "positive" ? 1 : 0;
      existing.neutralCount += review.sentiment === "neutral" ? 1 : 0;
      existing.negativeCount += review.sentiment === "negative" ? 1 : 0;
      if (review.sentimentScore !== null) {
        existing.confidenceTotal += review.sentimentScore;
        existing.confidenceCount += 1;
      }
      continue;
    }

    productInsightMap.set(review.productId, {
      productId: review.productId,
      productName: review.productName,
      category: review.productCategory,
      reviewCount: 1,
      averageRating: 0,
      averageConfidence: null,
      positiveCount: review.sentiment === "positive" ? 1 : 0,
      neutralCount: review.sentiment === "neutral" ? 1 : 0,
      negativeCount: review.sentiment === "negative" ? 1 : 0,
      dominantSentiment: "neutral",
      ratingTotal: review.rating,
      confidenceTotal: review.sentimentScore ?? 0,
      confidenceCount: review.sentimentScore !== null ? 1 : 0,
    });
  }

  const productInsights = Array.from(productInsightMap.values())
    .map<ProductInsight>((item) => ({
      productId: item.productId,
      productName: item.productName,
      category: item.category,
      reviewCount: item.reviewCount,
      averageRating: item.ratingTotal / item.reviewCount,
      averageConfidence:
        item.confidenceCount > 0
          ? item.confidenceTotal / item.confidenceCount
          : null,
      positiveCount: item.positiveCount,
      neutralCount: item.neutralCount,
      negativeCount: item.negativeCount,
      dominantSentiment: dominantSentimentFromCounts(item),
    }))
    .sort(
      (a, b) =>
        b.reviewCount - a.reviewCount || b.averageRating - a.averageRating
    );

  const topPositiveProduct = [...productInsights]
    .filter((item) => item.positiveCount > 0)
    .sort(
      (a, b) =>
        b.positiveCount / b.reviewCount - a.positiveCount / a.reviewCount ||
        b.averageRating - a.averageRating
    )[0];

  const attentionProduct = [...productInsights]
    .filter((item) => item.negativeCount > 0)
    .sort(
      (a, b) =>
        b.negativeCount / b.reviewCount - a.negativeCount / a.reviewCount ||
        b.reviewCount - a.reviewCount
    )[0];

  const positiveShare =
    totalReviews > 0 ? (positiveCount / totalReviews) * 100 : 0;

  const statCards = [
    {
      title: "Total Ulasan",
      value: totalReviews.toString(),
      description: "Seluruh review yang sudah dianalisis",
      icon: MessageSquareText,
      gradient: "from-blue-500 to-indigo-600",
      shadow: "shadow-blue-500/20",
    },
    {
      title: "Sentimen Positif",
      value: formatPercent(positiveShare),
      description: `${positiveCount} ulasan bernada positif`,
      icon: ThumbsUp,
      gradient: "from-emerald-500 to-teal-600",
      shadow: "shadow-emerald-500/20",
    },
    {
      title: "Rata-rata Rating",
      value: totalReviews > 0 ? formatRating(averageRating) : "-",
      description: "Skor rata-rata pembeli",
      icon: Star,
      gradient: "from-amber-500 to-orange-600",
      shadow: "shadow-amber-500/20",
    },
    {
      title: "Confidence ML",
      value: formatConfidence(averageConfidence),
      description: "Keyakinan rata-rata model IndoBERT",
      icon: BrainCircuit,
      gradient: "from-violet-500 to-fuchsia-600",
      shadow: "shadow-violet-500/20",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analisis Sentimen</h1>
        <p className="text-muted-foreground text-sm">
          Pantau kualitas review, distribusi sentimen, dan produk yang perlu
          perhatian.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} shadow-md ${card.shadow}`}
              >
                <card.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Peta Sentimen Review</CardTitle>
            <CardDescription>
              Distribusi emosi pembeli dan penyebaran rating dari ulasan yang
              masuk.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SentimentCharts
              distributionData={sentimentDistribution}
              ratingData={ratingDistribution}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sorotan Cepat</CardTitle>
            <CardDescription>
              Ringkasan yang langsung bisa dipakai untuk evaluasi produk.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center gap-2">
                <ThumbsUp className="h-4 w-4 text-emerald-600" />
                <p className="font-medium">Produk dengan respons terbaik</p>
              </div>
              {topPositiveProduct ? (
                <div className="mt-3 space-y-1">
                  <p className="text-sm font-semibold">
                    {topPositiveProduct.productName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {topPositiveProduct.positiveCount} dari{" "}
                    {topPositiveProduct.reviewCount} ulasan bernada positif.
                  </p>
                  <Badge variant="secondary" className="mt-1">
                    Rating {formatRating(topPositiveProduct.averageRating)}
                  </Badge>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Belum ada cukup data positif untuk ditampilkan.
                </p>
              )}
            </div>

            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center gap-2">
                <TriangleAlert className="h-4 w-4 text-destructive" />
                <p className="font-medium">Produk yang perlu perhatian</p>
              </div>
              {attentionProduct ? (
                <div className="mt-3 space-y-1">
                  <p className="text-sm font-semibold">
                    {attentionProduct.productName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {attentionProduct.negativeCount} ulasan bernada negatif dari{" "}
                    {attentionProduct.reviewCount} total ulasan.
                  </p>
                  <Badge variant="destructive" className="mt-1">
                    Prioritas tindak lanjut
                  </Badge>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Belum ada ulasan negatif yang terdeteksi.
                </p>
              )}
            </div>

            <div className="rounded-xl border bg-muted/20 p-4">
              <p className="font-medium">Komposisi Sentimen</p>
              <div className="mt-3 space-y-2 text-sm">
                {sentimentDistribution.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-medium">
                      {item.value} ulasan
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Performa per Produk</CardTitle>
            <CardDescription>
              Produk yang paling banyak dibahas pembeli beserta sentimen
              dominannya.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {productInsights.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Belum ada review produk.
              </p>
            ) : (
              <div className="rounded-xl border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produk</TableHead>
                      <TableHead className="text-right">Ulasan</TableHead>
                      <TableHead className="text-right">Rating</TableHead>
                      <TableHead className="text-right">Dominan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productInsights.slice(0, 8).map((item) => {
                      const config = sentimentConfig[item.dominantSentiment];
                      return (
                        <TableRow key={item.productId}>
                          <TableCell className="whitespace-normal">
                            <div>
                              <p className="font-medium">{item.productName}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.category || "Tanpa kategori"}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {item.reviewCount}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatRating(item.averageRating)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant={config.badgeVariant}>
                              {config.label}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ulasan Terbaru</CardTitle>
            <CardDescription>
              Review terbaru lengkap dengan hasil klasifikasi sentiment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reviews.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Belum ada ulasan masuk.
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.slice(0, 6).map((review) => {
                  const config =
                    review.sentiment !== null
                      ? sentimentConfig[review.sentiment]
                      : null;

                  return (
                    <div
                      key={review.id}
                      className="rounded-xl border bg-muted/10 p-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{review.productName}</p>
                        {config ? (
                          <Badge variant={config.badgeVariant}>
                            {config.label}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Belum dianalisis</Badge>
                        )}
                        <Badge variant="outline">
                          {review.rating}/5 bintang
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {truncateComment(review.comment)}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>{review.buyerName}</span>
                        <span>{formatDate(review.createdAt)}</span>
                        <span>
                          Confidence {formatConfidence(review.sentimentScore)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
