"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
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
import { Trash2 } from "lucide-react";

interface DeleteCategoryDialogProps {
  category: {
    name: string;
    productCount: number;
  };
  trigger?: React.ReactElement;
}

export function DeleteCategoryDialog({
  category,
  trigger,
}: DeleteCategoryDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleDelete = async () => {
    setLoading(true);

    try {
      const { error } = await supabase
        .from("product_categories")
        .delete()
        .eq("name", category.name);

      if (error) {
        throw error;
      }

      toast.success("Kategori berhasil dihapus.");
      setOpen(false);
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "Gagal menghapus kategori."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button variant="ghost" size="icon-sm">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Hapus Kategori</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menghapus{" "}
            <strong>{category.name}</strong>?{" "}
            {category.productCount > 0
              ? `${category.productCount} produk yang memakainya akan menjadi tanpa kategori.`
              : "Tindakan ini tidak dapat dibatalkan."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
