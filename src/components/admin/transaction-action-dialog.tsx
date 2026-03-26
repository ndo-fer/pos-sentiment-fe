"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface TransactionActionDialogProps {
  transactionId: string | null;
  action: "accepted" | "rejected" | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionActionDialog({
  transactionId,
  action,
  open,
  onOpenChange,
}: TransactionActionDialogProps) {
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const isAccept = action === "accepted";
  const title = isAccept ? "Terima Pesanan" : "Tolak Pesanan";
  const description = isAccept
    ? "Apakah Anda yakin ingin menerima pesanan ini? Stok produk akan otomatis dikurangi."
    : "Apakah Anda yakin ingin menolak pesanan ini? Silakan berikan alasan (opsional).";

  const handleConfirm = async () => {
    if (!transactionId || !action) return;

    setIsSubmitting(true);
    try {
      // Update transaction status
      const { error } = await supabase
        .from("transactions")
        .update({
          status: action,
          admin_notes: notes.trim() || null,
        })
        .eq("id", transactionId);

      if (error) throw error;

      // If accepting, decrement product stock for each item
      if (isAccept) {
        const { data: items, error: itemsError } = await supabase
          .from("transaction_items")
          .select("product_id, quantity")
          .eq("transaction_id", transactionId);

        if (itemsError) throw itemsError;

        for (const item of items ?? []) {
          const { data: product } = await supabase
            .from("products")
            .select("stock")
            .eq("id", item.product_id)
            .single();

          if (product) {
            const newStock = Math.max(0, product.stock - item.quantity);
            const { error: stockError } = await supabase
              .from("products")
              .update({ stock: newStock })
              .eq("id", item.product_id);

            if (stockError) {
              console.error(`Failed to update stock for ${item.product_id}:`, stockError);
            }
          }
        }
      }

      toast.success(`Pesanan berhasil ${isAccept ? "diterima" : "ditolak"}`);
      onOpenChange(false);
      setNotes("");
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        `Gagal memproses pesanan: ${
          error instanceof Error ? error.message : "Terjadi kesalahan"
        }`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="notes">Catatan Admin (Opsional)</Label>
            <Textarea
              id="notes"
              placeholder={
                isAccept
                  ? "Catatan penerimaan..."
                  : "Alasan penolakan pesanan..."
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            variant={isAccept ? "default" : "destructive"}
            onClick={handleConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Konfirmasi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
