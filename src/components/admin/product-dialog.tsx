"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  deleteProductImage,
  uploadProductImage,
  validateProductImageFile,
} from "@/lib/supabase/product-images";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ProductForm, getInitialFormData } from "./product-form";
import type { ProductFormData } from "./product-form";
import type { Product } from "@/types/database";
import { Plus } from "lucide-react";

interface ProductDialogProps {
  categories: string[];
  product?: Product | null;
  trigger?: React.ReactElement;
}

export function ProductDialog({
  categories,
  product,
  trigger,
}: ProductDialogProps) {
  const isEdit = !!product;
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>(
    getInitialFormData(product)
  );
  const router = useRouter();
  const supabase = createClient();

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setFormData(getInitialFormData(product));
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("Nama produk wajib diisi");
      return;
    }
    const parsedPrice = Number.parseFloat(formData.price);
    if (!formData.price || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Harga harus valid");
      return;
    }
    const parsedStock = Number.parseInt(formData.stock, 10);
    if (!formData.stock || Number.isNaN(parsedStock) || parsedStock < 0) {
      toast.error("Stok harus valid");
      return;
    }
    if (formData.image_file) {
      const imageValidationError = validateProductImageFile(formData.image_file);
      if (imageValidationError) {
        toast.error(imageValidationError);
        return;
      }
    }

    setLoading(true);
    let uploadedImageUrl: string | null = null;

    try {
      if (formData.image_file) {
        const uploadResult = await uploadProductImage(
          supabase,
          formData.image_file,
          formData.name
        );
        uploadedImageUrl = uploadResult.publicUrl;
      }

      const nextImageUrl =
        uploadedImageUrl ??
        (formData.remove_image ? null : formData.image_url.trim() || null);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parsedPrice,
        stock: parsedStock,
        category: formData.category || null,
        image_url: nextImageUrl,
      };

      if (isEdit && product) {
        const { error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", product.id);
        if (error) throw error;
        toast.success("Produk berhasil diperbarui");
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw error;
        toast.success("Produk berhasil ditambahkan");
      }

      if (isEdit && product?.image_url && product.image_url !== nextImageUrl) {
        try {
          await deleteProductImage(supabase, product.image_url);
        } catch (cleanupError) {
          console.error("Failed to clean up previous product image", cleanupError);
        }
      }

      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      if (uploadedImageUrl) {
        try {
          await deleteProductImage(supabase, uploadedImageUrl);
        } catch (cleanupError) {
          console.error("Failed to clean up uploaded product image", cleanupError);
        }
      }

      toast.error(
        err instanceof Error ? err.message : "Terjadi kesalahan"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Produk
            </Button>
          )
        }
      />
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Produk" : "Tambah Produk Baru"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Perbarui informasi produk di bawah ini."
              : "Isi formulir di bawah untuk menambahkan produk baru."}
          </DialogDescription>
        </DialogHeader>

        <ProductForm
          categories={categories}
          key={`${product?.id ?? "new"}-${open ? "open" : "closed"}`}
          formData={formData}
          onFormChange={setFormData}
        />

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading
              ? "Menyimpan..."
              : isEdit
              ? "Simpan Perubahan"
              : "Tambah Produk"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
