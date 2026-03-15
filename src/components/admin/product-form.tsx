"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Product } from "@/types/database";

const CATEGORIES = [
  "Makanan",
  "Minuman",
  "Snack",
  "Elektronik",
  "Pakaian",
  "Lainnya",
];

export type ProductFormData = {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  image_url: string;
};

interface ProductFormProps {
  initialData?: Product | null;
  formData: ProductFormData;
  onFormChange: (data: ProductFormData) => void;
}

export function ProductForm({
  formData,
  onFormChange,
}: ProductFormProps) {
  const updateField = (field: keyof ProductFormData, value: string) => {
    onFormChange({ ...formData, [field]: value });
  };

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
          value={formData.category}
          onValueChange={(val) => updateField("category", val as string)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Pilih kategori" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="image_url">URL Gambar</Label>
        <Input
          id="image_url"
          placeholder="https://example.com/image.jpg"
          value={formData.image_url}
          onChange={(e) => updateField("image_url", e.target.value)}
        />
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
  };
}
