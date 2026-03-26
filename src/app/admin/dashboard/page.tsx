import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
} from "lucide-react";
import { TransactionChart } from "@/components/admin/transaction-chart";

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

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  accepted: "default",
  rejected: "destructive",
};

const statusLabel: Record<string, string> = {
  pending: "Menunggu",
  accepted: "Diterima",
  rejected: "Ditolak",
};

function buildStatusData(counts: Record<string, number>) {
  return [
    { name: "pending", value: counts.pending || 0, label: "Menunggu" },
    { name: "accepted", value: counts.accepted || 0, label: "Diterima" },
    { name: "rejected", value: counts.rejected || 0, label: "Ditolak" },
  ];
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // Fetch all stats in parallel
  const [productsRes, transactionsRes, buyerRes, recentRes] =
    await Promise.all([
      supabase.from("products").select("id"),
      supabase.from("transactions").select("*"),
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "buyer"),
      supabase
        .from("transactions")
        .select("*, profiles(full_name)")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const products = productsRes.data;
  const transactions = transactionsRes.data;
  const buyerCount = buyerRes.count;
  const recentTransactions = recentRes.data;

  // Calculate stats
  const totalProducts = products?.length ?? 0;
  const totalTransactions = transactions?.length ?? 0;
  const totalBuyers = buyerCount ?? 0;
  const totalRevenue =
    transactions
      ?.filter((t) => t.status === "accepted")
      .reduce((sum, t) => sum + (t.total_amount || 0), 0) ?? 0;

  // Status counts
  const statusCounts: Record<string, number> = { pending: 0, accepted: 0, rejected: 0 };
  transactions?.forEach((t) => {
    if (statusCounts[t.status] !== undefined) statusCounts[t.status]++;
  });

  const chartData = buildStatusData(statusCounts);

  const statCards = [
    {
      title: "Total Pendapatan",
      value: formatRupiah(totalRevenue),
      description: "Dari transaksi diterima",
      icon: DollarSign,
      gradient: "from-emerald-500 to-teal-600",
      shadow: "shadow-emerald-500/20",
    },
    {
      title: "Total Transaksi",
      value: totalTransactions.toString(),
      description: `${statusCounts.pending} menunggu`,
      icon: ShoppingCart,
      gradient: "from-blue-500 to-indigo-600",
      shadow: "shadow-blue-500/20",
    },
    {
      title: "Total Produk",
      value: totalProducts.toString(),
      description: "Produk terdaftar",
      icon: Package,
      gradient: "from-violet-500 to-purple-600",
      shadow: "shadow-violet-500/20",
    },
    {
      title: "Total Pembeli",
      value: totalBuyers.toString(),
      description: "Pengguna terdaftar",
      icon: Users,
      gradient: "from-orange-500 to-rose-600",
      shadow: "shadow-orange-500/20",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          Ringkasan toko Anda
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div
                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-md ${card.shadow}`}
              >
                <card.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts + Recent Transactions */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Donut Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status Transaksi</CardTitle>
          </CardHeader>
          <CardContent>
            <TransactionChart data={chartData} />
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transaksi Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {!recentTransactions || recentTransactions.length === 0 ? (
              <p className="text-muted-foreground text-sm py-8 text-center">
                Belum ada transaksi
              </p>
            ) : (
              <div className="space-y-4">
                {recentTransactions.map((tx) => {
                  const profile = tx.profiles as unknown as { full_name: string } | null;
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {profile?.full_name || "Pembeli"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(tx.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={statusVariant[tx.status] || "secondary"}>
                          {statusLabel[tx.status] || tx.status}
                        </Badge>
                        <span className="text-sm font-semibold min-w-[80px] text-right">
                          {formatRupiah(tx.total_amount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
