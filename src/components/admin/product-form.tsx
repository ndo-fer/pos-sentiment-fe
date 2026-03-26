"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProductImage } from "@/components/ui/product-image";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Product } from "@/types/database";

const NO_CATEGORY_VALUE = "__none__";
const NO_CATEGORY_LABEL = "Tanpa Kategori";

export type ProductFormData = {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  image_url: string;
  image_file: File | null;
  remove_image: boolean;
};

interface ProductFormProps {
  categories: string[];
  formData: ProductFormData;
  onFormChange: (data: ProductFormData) => void;
}

export function ProductForm({
  categories,
  formData,
  onFormChange,
}: ProductFormProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const categoryOptions = Array.from(
    new Set(formData.category ? [formData.category, ...categories] : categories)
  );

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const updateField = (field: keyof ProductFormData, value: string) => {
    onFormChange({ ...formData, [field]: value });
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    onFormChange({ ...formData, image_file: file });
    event.target.value = "";
  };

  const displayedImageUrl =
    previewUrl ?? (!formData.remove_image ? formData.image_url : null);
  const hasExistingImage = Boolean(formData.image_url);

  return (
    <div className="grid gap-4 py-2">
      <div className="grid gap-2">
        <Label htmlFor="name">Nama Produk *</Label>
        <Input
          id="name"
          placeholder="Masukkan nama produk"
          value={formData.name}
          onChange={(e) => updateField("name", e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          id="description"
          placeholder="Masukkan deskripsi produk"
          value={formData.description}
          onChange={(e) => updateField("description", e.target.value)}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Harga (Rp) *</Label>
          <Input
            id="price"
            type="number"
            min="0"
            placeholder="0"
            value={formData.price}
            onChange={(e) => updateField("price", e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="stock">Stok *</Label>
          <Input
            id="stock"
            type="number"
            min="0"
            placeholder="0"
            value={formData.stock}
            onChange={(e) => updateField("stock", e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Kategori</Label>
        <Select
          value={formData.category || NO_CATEGORY_VALUE}
          onValueChange={(value) =>
            updateField(
              "category",
              !value || value === NO_CATEGORY_VALUE ? "" : value
            )
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue>
              {formData.category || NO_CATEGORY_LABEL}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_CATEGORY_VALUE}>{NO_CATEGORY_LABEL}</SelectItem>
            {categoryOptions.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {categories.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Belum ada kategori master. Produk tetap bisa disimpan tanpa kategori.
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="image_upload">Gambar Produk</Label>
        <Input
          id="image_upload"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        <p className="text-xs text-muted-foreground">
          Upload file gambar maksimal 5 MB.
        </p>

        {formData.image_file ? (
          <p className="text-xs text-muted-foreground">
            File terpilih: {formData.image_file.name}
          </p>
        ) : hasExistingImage ? (
          <p className="text-xs text-muted-foreground">
            {formData.remove_image
              ? "Gambar saat ini akan dihapus setelah disimpan."
              : "Gambar saat ini tetap digunakan jika tidak diganti."}
          </p>
        ) : null}

        {displayedImageUrl ? (
          <div className="space-y-3 rounded-lg border border-dashed p-3">
            <div className="relative h-40 overflow-hidden rounded-md">
              <ProductImage
                src={displayedImageUrl}
                alt={formData.name || "Preview gambar produk"}
                sizes="(max-width: 768px) 100vw, 320px"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.image_file ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (previewUrl) {
                      URL.revokeObjectURL(previewUrl);
                    }
                    setPreviewUrl(null);
                    onFormChange({ ...formData, image_file: null });
                  }}
                >
                  Batalkan File
                </Button>
              ) : hasExistingImage ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onFormChange({
                      ...formData,
                      remove_image: !formData.remove_image,
                    })
                  }
                >
                  {formData.remove_image
                    ? "Gunakan Gambar Lama"
                    : "Hapus Gambar"}
                </Button>
              ) : null}
            </div>
          </div>
        ) : hasExistingImage && formData.remove_image ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() =>
              onFormChange({ ...formData, remove_image: false })
            }
          >
            Gunakan Gambar Lama
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function getInitialFormData(product?: Product | null): ProductFormData {
  return {
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    stock: product?.stock?.toString() ?? "0",
    category: product?.category ?? "",
    image_url: product?.image_url ?? "",
    image_file: null,
    remove_image: false,
  };
}
