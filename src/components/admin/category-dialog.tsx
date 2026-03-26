"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { ProductCategory } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";

interface CategoryDialogProps {
  category?: ProductCategory | null;
  trigger?: React.ReactElement;
}

function getErrorMessage(error: { code?: string; message: string }) {
  if (error.code === "23505") {
    return "Kategori dengan nama tersebut sudah ada.";
  }

  return error.message;
}

export function CategoryDialog({
  category,
  trigger,
}: CategoryDialogProps) {
  const isEdit = Boolean(category);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(category?.name ?? "");
  const router = useRouter();
  const supabase = createClient();

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setName(category?.name ?? "");
    }
  };

  const handleSubmit = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      toast.error("Nama kategori wajib diisi.");
      return;
    }

    if (isEdit && trimmedName === category?.name) {
      setOpen(false);
      return;
    }

    setLoading(true);

    try {
      if (isEdit && category) {
        const { error } = await supabase
          .from("product_categories")
          .update({ name: trimmedName })
          .eq("name", category.name);

        if (error) {
          throw error;
        }

        toast.success("Kategori berhasil diperbarui.");
      } else {
        const { error } = await supabase
          .from("product_categories")
          .insert({ name: trimmedName });

        if (error) {
          throw error;
        }

        toast.success("Kategori berhasil ditambahkan.");
      }

      setOpen(false);
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error && typeof error === "object" && "message" in error
          ? getErrorMessage(error as { code?: string; message: string })
          : "Gagal menyimpan kategori."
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
              Tambah Kategori
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Kategori" : "Tambah Kategori"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Perbarui nama kategori master. Produk yang memakai kategori ini akan ikut diperbarui."
              : "Tambahkan kategori baru agar bisa dipilih saat membuat atau mengedit produk."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2 py-2">
          <Label htmlFor="category-name">Nama Kategori</Label>
          <Input
            id="category-name"
            placeholder="Contoh: Makanan"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleSubmit();
              }
            }}
          />
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading
              ? "Menyimpan..."
              : isEdit
              ? "Simpan Perubahan"
              : "Tambah Kategori"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
