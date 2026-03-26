import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  getPaginationRange,
  getSearchParam,
  parsePageParam,
  resolveSearchParams,
  type SearchParamMap,
} from "@/lib/pagination";
import { ClipboardList } from "lucide-react";
import Link from "next/link";

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Menunggu", variant: "secondary" },
  accepted: { label: "Diterima", variant: "default" },
  rejected: { label: "Ditolak", variant: "destructive" },
};

interface TransactionItemSummary {
  id: string;
  products: { name: string } | { name: string }[] | null;
}

interface BuyerOrderSummary {
  id: string;
  total_amount: number;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  transaction_items: TransactionItemSummary[];
}

function pickFirst<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value;
}

const PAGE_SIZE = 10;

export default async function BuyerOrdersPage({
  searchParams,
}: {
  searchParams?: SearchParamMap | Promise<SearchParamMap>;
}) {
  const params = await resolveSearchParams(searchParams);
  const page = parsePageParam(getSearchParam(params, "page"));
  const { from, to } = getPaginationRange(page, PAGE_SIZE);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">Anda perlu login untuk melihat pesanan</p>
      </div>
    );
  }

  const { data: transactions, error, count } = await supabase
    .from("transactions")
    .select("*, transaction_items(*, products(name))", { count: "exact" })
    .eq("buyer_id", user.id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">Gagal memuat pesanan: {error.message}</p>
      </div>
    );
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const totalCount = count ?? 0;
  const orderItems = (transactions as BuyerOrderSummary[] | null) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Riwayat Pesanan</h1>
        <p className="text-muted-foreground text-sm">
          {totalCount} pesanan
        </p>
      </div>

      {orderItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ClipboardList className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <p className="text-lg font-medium text-muted-foreground">
            Belum ada pesanan
          </p>
          <p className="text-sm text-muted-foreground/70">
            Pesanan Anda akan muncul di sini setelah checkout
          </p>
        </div>
      ) : (
        <div className="space-y-3 flex flex-col gap-1">
          {orderItems.map((tx) => {
            const status = statusConfig[tx.status] ?? statusConfig.pending;
            const itemCount = tx.transaction_items?.length ?? 0;
            const itemNames = tx.transaction_items
              ?.slice(0, 3)
              .map((item) => pickFirst(item.products)?.name ?? "Produk")
              .join(", ");

            return (
              <Link key={tx.id} href={`/buyer/orders/${tx.id}`}>
                <Card className="p-4 hover:shadow-md transition-shadow duration-200 cursor-pointer">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={status.variant}>{status.label}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(tx.created_at)}
                        </span>
                      </div>
                      <p className="text-sm truncate text-muted-foreground">
                        {itemNames}
                        {itemCount > 3 && ` +${itemCount - 3} lainnya`}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {itemCount} item
                      </p>
                    </div>
                    <p className="font-bold text-blue-600 dark:text-blue-400 shrink-0">
                      {formatPrice(tx.total_amount)}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <PaginationControls
        pathname="/buyer/orders"
        currentItems={orderItems.length}
        currentPage={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
      />
    </div>
  );
}
