"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Check, X } from "lucide-react";

export type TransactionWithDetails = {
  id: string;
  buyer_id: string;
  total_amount: number;
  status: "pending" | "accepted" | "rejected";
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  profiles: { full_name: string } | null;
  transaction_items: {
    id: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    products: { name: string } | null;
  }[];
};

const statusVariant: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "outline",
  accepted: "default",
  rejected: "destructive",
};

const statusLabel: Record<string, string> = {
  pending: "Menunggu",
  accepted: "Diterima",
  rejected: "Ditolak",
};

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface TransactionDetailDialogProps {
  transaction: TransactionWithDetails | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAction: (
    transactionId: string,
    action: "accepted" | "rejected"
  ) => void;
}

export function TransactionDetailDialog({
  transaction,
  open,
  onOpenChange,
  onAction,
}: TransactionDetailDialogProps) {
  if (!transaction) return null;

  const isPending = transaction.status === "pending";
  const buyerName =
    (transaction.profiles as unknown as { full_name: string } | null)
      ?.full_name || "Pembeli";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Detail Transaksi</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Header info */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground">Pembeli</p>
              <p className="font-medium">{buyerName}</p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground">Status</p>
              <Badge variant={statusVariant[transaction.status]}>
                {statusLabel[transaction.status]}
              </Badge>
            </div>
            <div>
              <p className="text-muted-foreground">Tanggal</p>
              <p className="font-medium">
                {formatDate(transaction.created_at)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground">Total</p>
              <p className="font-bold text-base">
                {formatRupiah(transaction.total_amount)}
              </p>
            </div>
          </div>

          {transaction.admin_notes && (
            <div className="rounded-lg bg-muted/50 p-3 text-sm">
              <p className="text-muted-foreground text-xs mb-1">
                Catatan Admin
              </p>
              <p>{transaction.admin_notes}</p>
            </div>
          )}

          <Separator />

          {/* Item list */}
          <div>
            <h4 className="font-medium text-sm mb-3">
              Item Pesanan ({transaction.transaction_items.length})
            </h4>
            <div className="space-y-2">
              {transaction.transaction_items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm rounded-lg border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">
                      {(
                        item.products as unknown as { name: string } | null
                      )?.name || "Produk"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.quantity} × {formatRupiah(item.unit_price)}
                    </p>
                  </div>
                  <p className="font-semibold ml-4">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions for pending */}
          {isPending && (
            <>
              <Separator />
              <div className="flex gap-2 justify-end">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    onOpenChange(false);
                    onAction(transaction.id, "rejected");
                  }}
                >
                  <X className="h-4 w-4 mr-1" />
                  Tolak
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onOpenChange(false);
                    onAction(transaction.id, "accepted");
                  }}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Terima
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
