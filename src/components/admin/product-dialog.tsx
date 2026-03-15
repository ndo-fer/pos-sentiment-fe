"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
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
import { Plus, Pencil } from "lucide-react";

interface ProductDialogProps {
  product?: Product | null;
  trigger?: React.ReactElement;
}

export function ProductDialog({ product, trigger }: ProductDialogProps) {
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
    if (!formData.price || parseFloat(formData.price) < 0) {
      toast.error("Harga harus valid");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock) || 0,
        category: formData.category || null,
        image_url: formData.image_url.trim() || null,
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

      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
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
      <DialogContent className="sm:max-w-md">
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
          initialData={product}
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
