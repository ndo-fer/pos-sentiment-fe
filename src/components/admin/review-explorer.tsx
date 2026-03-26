"use client";

import { useState, useTransition, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListFilter, RotateCcw, Search } from "lucide-react";

export type SentimentValue = "positive" | "neutral" | "negative" | null;

export interface ReviewItem {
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

interface ReviewExplorerProps {
  reviews: ReviewItem[];
  productOptions: Array<{
    id: string;
    name: string;
    category: string | null;
  }>;
  filters: {
    searchQuery: string;
    productFilter: string;
    sentimentFilter: string;
    ratingFilter: string;
  };
  totalCount: number;
}

type SentimentFilter =
  | "all"
  | Exclude<SentimentValue, null>
  | "unanalyzed";

const sentimentConfig: Record<
  Exclude<SentimentFilter, "all">,
  {
    label: string;
    badgeVariant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  positive: { label: "Positif", badgeVariant: "default" },
  neutral: { label: "Netral", badgeVariant: "secondary" },
  negative: { label: "Negatif", badgeVariant: "destructive" },
  unanalyzed: { label: "Belum dianalisis", badgeVariant: "outline" },
};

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

export function ReviewExplorer({
  reviews,
  productOptions,
  filters,
  totalCount,
}: ReviewExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState(filters.searchQuery);
  const selectedProductLabel =
    filters.productFilter === "all"
      ? "Semua Produk"
      : productOptions.find((product) => product.id === filters.productFilter)
          ?.name ?? "Produk";
  const selectedSentimentLabel =
    filters.sentimentFilter === "all"
      ? "Semua Sentimen"
      : filters.sentimentFilter === "positive"
        ? "Positif"
        : filters.sentimentFilter === "neutral"
          ? "Netral"
          : filters.sentimentFilter === "negative"
            ? "Negatif"
            : "Belum dianalisis";
  const selectedRatingLabel =
    filters.ratingFilter === "all"
      ? "Semua Rating"
      : `${filters.ratingFilter} bintang`;

  const visibleProductCount = new Set(
    reviews.map((review) => review.productId)
  ).size;
  const positiveCount = reviews.filter(
    (review) => review.sentiment === "positive"
  ).length;
  const negativeCount = reviews.filter(
    (review) => review.sentiment === "negative"
  ).length;
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : null;

  const hasActiveFilters =
    filters.searchQuery.length > 0 ||
    filters.productFilter !== "all" ||
    filters.sentimentFilter !== "all" ||
    filters.ratingFilter !== "all";

  const updateFilters = ({
    nextSearch = filters.searchQuery,
    nextProduct = filters.productFilter,
    nextSentiment = filters.sentimentFilter,
    nextRating = filters.ratingFilter,
  }: {
    nextSearch?: string;
    nextProduct?: string;
    nextSentiment?: string;
    nextRating?: string;
  }) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      const normalizedSearch = nextSearch.trim();

      if (normalizedSearch) {
        params.set("q", normalizedSearch);
      } else {
        params.delete("q");
      }

      if (nextProduct !== "all") {
        params.set("product", nextProduct);
      } else {
        params.delete("product");
      }

      if (nextSentiment !== "all") {
        params.set("sentiment", nextSentiment);
      } else {
        params.delete("sentiment");
      }

      if (nextRating !== "all") {
        params.set("rating", nextRating);
      } else {
        params.delete("rating");
      }

      params.delete("page");

      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    });
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateFilters({ nextSearch: searchQuery });
  };

  const handleSentimentChange = (value: string | null) => {
    updateFilters({
      nextSentiment: (value ?? "all") as SentimentFilter | "all",
    });
  };

  const handleReset = () => {
    setSearchQuery("");
    updateFilters({
      nextSearch: "",
      nextProduct: "all",
      nextSentiment: "all",
      nextRating: "all",
    });
  };

  const statCards = [
    {
      title: "Total Hasil",
      value: totalCount.toString(),
      description: "Jumlah review yang cocok dengan filter",
    },
    {
      title: "Baris Halaman Ini",
      value: reviews.length.toString(),
      description: "Jumlah review pada halaman saat ini",
    },
    {
      title: "Produk di Halaman",
      value: visibleProductCount.toString(),
      description: "Produk yang muncul pada hasil saat ini",
    },
    {
      title: "Rating Halaman",
      value: averageRating !== null ? formatRating(averageRating) : "-",
      description: `${positiveCount} positif, ${negativeCount} negatif di halaman ini`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ulasan Pembeli</h1>
        <p className="text-sm text-muted-foreground">
          Lihat semua review dan hasil klasifikasi sentimennya, lalu saring
          berdasarkan produk, sentimen, rating, atau kata kunci.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ListFilter className="h-4 w-4" />
            Filter Ulasan
          </CardTitle>
          <CardDescription>
            Filter bekerja di server, jadi hasil dan pagination selalu akurat
            untuk seluruh dataset.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="grid gap-3 lg:grid-cols-[1.4fr_repeat(3,minmax(0,0.8fr))_auto]"
            onSubmit={handleSearchSubmit}
          >
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari komentar review"
                className="h-10 pl-9"
              />
            </div>

            <Select
              value={filters.productFilter}
              onValueChange={(value) =>
                updateFilters({ nextProduct: value ?? "all" })
              }
            >
              <SelectTrigger className="h-10 w-full">
                <span className="flex flex-1 items-center text-left">
                  {selectedProductLabel}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Produk</SelectItem>
                {productOptions.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.sentimentFilter}
              onValueChange={handleSentimentChange}
            >
              <SelectTrigger className="h-10 w-full">
                <span className="flex flex-1 items-center text-left">
                  {selectedSentimentLabel}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Sentimen</SelectItem>
                <SelectItem value="positive">Positif</SelectItem>
                <SelectItem value="neutral">Netral</SelectItem>
                <SelectItem value="negative">Negatif</SelectItem>
                <SelectItem value="unanalyzed">Belum dianalisis</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.ratingFilter}
              onValueChange={(value) =>
                updateFilters({ nextRating: value ?? "all" })
              }
            >
              <SelectTrigger className="h-10 w-full">
                <span className="flex flex-1 items-center text-left">
                  {selectedRatingLabel}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Rating</SelectItem>
                <SelectItem value="5">5 bintang</SelectItem>
                <SelectItem value="4">4 bintang</SelectItem>
                <SelectItem value="3">3 bintang</SelectItem>
                <SelectItem value="2">2 bintang</SelectItem>
                <SelectItem value="1">1 bintang</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" disabled={isPending}>
              Terapkan
            </Button>
          </form>

          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-muted-foreground">
              Menampilkan {reviews.length} review pada halaman ini dari total{" "}
              {totalCount} hasil.
              {averageRating !== null && (
                <span> Rating rata-rata {formatRating(averageRating)}.</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasActiveFilters && <Badge variant="secondary">Filter aktif</Badge>}
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={!hasActiveFilters}
              >
                <RotateCcw className="h-4 w-4" />
                Reset filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Semua Review</CardTitle>
          <CardDescription>
            Daftar review pada halaman aktif, lengkap dengan label sentimen dan
            confidence model.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead>Pembeli</TableHead>
                  <TableHead>Sentimen</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                  <TableHead className="text-right">Confidence</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Komentar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-10 text-center text-muted-foreground"
                    >
                      Tidak ada review yang cocok dengan filter saat ini.
                    </TableCell>
                  </TableRow>
                ) : (
                  reviews.map((review) => {
                    const sentimentKey = review.sentiment ?? "unanalyzed";
                    const config = sentimentConfig[sentimentKey];

                    return (
                      <TableRow key={review.id}>
                        <TableCell className="whitespace-normal">
                          <div className="min-w-[180px]">
                            <p className="font-medium">{review.productName}</p>
                            <p className="text-xs text-muted-foreground">
                              {review.productCategory || "Tanpa kategori"}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>{review.buyerName}</TableCell>
                        <TableCell>
                          <Badge variant={config.badgeVariant}>
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {review.rating}/5
                        </TableCell>
                        <TableCell className="text-right">
                          {formatConfidence(review.sentimentScore)}
                        </TableCell>
                        <TableCell>{formatDate(review.createdAt)}</TableCell>
                        <TableCell className="max-w-[360px] whitespace-normal text-sm text-muted-foreground">
                          {review.comment}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
