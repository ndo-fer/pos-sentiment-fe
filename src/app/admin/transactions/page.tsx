import { createClient } from "@/lib/supabase/server";
import { TransactionsTable } from "@/components/admin/transactions-table";
import type { TransactionWithDetails } from "@/components/admin/transaction-detail-dialog";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  getPaginationRange,
  getSearchParam,
  parsePageParam,
  resolveSearchParams,
  type SearchParamMap,
} from "@/lib/pagination";

const PAGE_SIZE = 10;
const validStatuses = ["pending", "accepted", "rejected"] as const;
type TransactionStatus = (typeof validStatuses)[number];

function isTransactionStatus(value: string): value is TransactionStatus {
  return validStatuses.includes(value as TransactionStatus);
}

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams?: SearchParamMap | Promise<SearchParamMap>;
}) {
  const params = await resolveSearchParams(searchParams);
  const page = parsePageParam(getSearchParam(params, "page"));
  const statusFilterRaw = getSearchParam(params, "status");
  const statusFilter =
    statusFilterRaw && isTransactionStatus(statusFilterRaw)
      ? statusFilterRaw
      : "all";
  const { from, to } = getPaginationRange(page, PAGE_SIZE);
  const supabase = await createClient();

  let query = supabase
    .from("transactions")
    .select("*, profiles(full_name), transaction_items(*, products(name))", {
      count: "exact",
    })
    .order("created_at", { ascending: false });

  if (statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data: transactions, error, count } = await query.range(from, to);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-destructive">
          Gagal memuat transaksi: {error.message}
        </p>
      </div>
    );
  }

  const totalCount = count ?? 0;
  const transactionItems =
    (transactions as TransactionWithDetails[] | null) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kelola Transaksi</h1>
        <p className="text-muted-foreground text-sm">
          {totalCount} transaksi tercatat
        </p>
      </div>

      <TransactionsTable
        transactions={transactionItems}
        statusFilter={statusFilter}
        totalCount={totalCount}
      />

      <PaginationControls
        pathname="/admin/transactions"
        query={{
          status: statusFilter !== "all" ? statusFilter : undefined,
        }}
        currentItems={transactionItems.length}
        currentPage={page}
        pageSize={PAGE_SIZE}
        totalCount={totalCount}
      />
    </div>
  );
}
