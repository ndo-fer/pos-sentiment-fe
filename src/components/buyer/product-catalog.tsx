"use client";

import { useState, useTransition, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/contexts/cart-context";
import type { Product } from "@/types/database";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductImage } from "@/components/ui/product-image";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Search, ShoppingCart, Package } from "lucide-react";
import { toast } from "sonner";

interface ProductCatalogProps {
  products: Product[];
  categories: string[];
  searchQuery: string;
  categoryFilter: string;
  totalCount: number;
}

export function ProductCatalog({
  products,
  categories,
  searchQuery,
  categoryFilter,
  totalCount,
}: ProductCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(searchQuery);
  const [category, setCategory] = useState(categoryFilter);
  const { addToCart } = useCart();
  const selectedCategoryLabel =
    category === "all" ? "Semua Kategori" : category;

  const updateFilters = (nextSearch: string, nextCategory: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      const normalizedSearch = nextSearch.trim();

      if (normalizedSearch) {
        params.set("q", normalizedSearch);
      } else {
        params.delete("q");
      }

      if (nextCategory !== "all") {
        params.set("category", nextCategory);
      } else {
        params.delete("category");
      }

      params.delete("page");

      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    });
  };

  const handleAdd = (product: Product) => {
    addToCart(product);
    toast.success(`${product.name} ditambahkan ke keranjang`);
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateFilters(search, category);
  };

  const handleCategoryChange = (value: string | null) => {
    const nextValue = value ?? "all";
    setCategory(nextValue);
    updateFilters(search, nextValue);
  };

  const handleReset = () => {
    setSearch("");
    setCategory("all");
    updateFilters("", "all");
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={handleSubmit}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={handleCategoryChange}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Semua Kategori">
              {selectedCategoryLabel}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" disabled={isPending}>
          Terapkan
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          disabled={!search && category === "all"}
        >
          Reset
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        Menampilkan {products.length} produk pada halaman ini dari {totalCount} hasil.
      </p>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Package className="h-12 w-12 text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">Tidak ada produk ditemukan</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product) => (
            <Card
              key={product.id}
              className="overflow-hidden flex flex-col hover:shadow-lg transition-shadow duration-200 py-0"
            >
              <ProductImage
                src={product.image_url}
                alt={product.name}
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                wrapperClassName="aspect-square"
                iconClassName="h-16 w-16"
              />

              <div className="p-4 flex flex-col flex-1 gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm line-clamp-2">
                    {product.name}
                  </h3>
                  {product.category && (
                    <Badge variant="secondary" className="shrink-0 text-xs">
                      {product.category}
                    </Badge>
                  )}
                </div>

                {product.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {product.description}
                  </p>
                )}

                <div className="mt-auto pt-2 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-bold text-blue-600 dark:text-blue-400">
                      {formatPrice(product.price)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Stok: {product.stock}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAdd(product)}
                    disabled={product.stock <= 0}
                    className="shrink-0"
                  >
                    <ShoppingCart className="h-4 w-4 mr-1" />
                    {product.stock <= 0 ? "Habis" : "Tambah"}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
