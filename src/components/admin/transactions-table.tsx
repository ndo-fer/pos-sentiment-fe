"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, X, Eye } from "lucide-react";
import {
  TransactionDetailDialog,
  type TransactionWithDetails,
} from "./transaction-detail-dialog";
import { TransactionActionDialog } from "./transaction-action-dialog";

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
    month: "short",
    year: "numeric",
  });
}

interface TransactionsTableProps {
  transactions: TransactionWithDetails[];
  statusFilter: string;
  totalCount: number;
}

export function TransactionsTable({
  transactions,
  statusFilter,
  totalCount,
}: TransactionsTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [selectedTx, setSelectedTx] =
    useState<TransactionWithDetails | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Action dialog state
  const [actionTxId, setActionTxId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<
    "accepted" | "rejected" | null
  >(null);
  const [actionOpen, setActionOpen] = useState(false);

  const handleAction = (
    transactionId: string,
    action: "accepted" | "rejected"
  ) => {
    setActionTxId(transactionId);
    setActionType(action);
    setActionOpen(true);
  };

  const handleRowClick = (tx: TransactionWithDetails) => {
    setSelectedTx(tx);
    setDetailOpen(true);
  };

  const handleStatusChange = (value: string | null) => {
    const nextValue = value ?? "all";

    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());

      if (nextValue === "all") {
        params.delete("status");
      } else {
        params.set("status", nextValue);
      }

      params.delete("page");

      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    });
  };

  return (
    <>
      {/* Filter */}
      <div className="flex items-center gap-2 mb-4">
        <Select value={statusFilter} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-[180px]" disabled={isPending}>
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="pending">Menunggu</SelectItem>
            <SelectItem value="accepted">Diterima</SelectItem>
            <SelectItem value="rejected">Ditolak</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {transactions.length} dari {totalCount} transaksi
        </span>
      </div>

      {/* Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pembeli</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground py-8"
                >
                  Tidak ada transaksi ditemukan
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((tx) => {
                const buyerName =
                  (
                    tx.profiles as unknown as {
                      full_name: string;
                    } | null
                  )?.full_name || "Pembeli";
                const isPending = tx.status === "pending";

                return (
                  <TableRow
                    key={tx.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleRowClick(tx)}
                  >
                    <TableCell className="font-medium">
                      {buyerName}
                    </TableCell>
                    <TableCell>{formatRupiah(tx.total_amount)}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[tx.status]}>
                        {statusLabel[tx.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(tx.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div
                        className="flex items-center justify-end gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleRowClick(tx)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {isPending && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() =>
                                handleAction(tx.id, "accepted")
                              }
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:bg-red-50"
                              onClick={() =>
                                handleAction(tx.id, "rejected")
                              }
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Detail Dialog */}
      <TransactionDetailDialog
        transaction={selectedTx}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onAction={handleAction}
      />

      {/* Action Dialog */}
      <TransactionActionDialog
        transactionId={actionTxId}
        action={actionType}
        open={actionOpen}
        onOpenChange={setActionOpen}
      />
    </>
  );
}
