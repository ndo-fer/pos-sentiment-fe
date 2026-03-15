"use client";

import { Cell, PieChart, Pie, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = [
  "oklch(0.65 0.18 250)",   // blue - pending
  "oklch(0.72 0.19 155)",   // green - accepted
  "oklch(0.65 0.20 25)",    // red - rejected
];

const STATUS_LABELS: Record<string, string> = {
  pending: "Menunggu",
  accepted: "Diterima",
  rejected: "Ditolak",
};

interface StatusData {
  name: string;
  value: number;
  label: string;
}

interface TransactionChartProps {
  data: StatusData[];
}

export function TransactionChart({ data }: TransactionChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">
        Belum ada transaksi
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6">
      <ResponsiveContainer width={180} height={180}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [
              `${value}`,
              STATUS_LABELS[name as string] || name,
            ]}
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid var(--border)",
              fontSize: "13px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="flex flex-col gap-3">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center gap-2.5">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <div>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground">
                {item.value} ({total > 0 ? Math.round((item.value / total) * 100) : 0}%)
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function buildStatusData(
  counts: Record<string, number>
): StatusData[] {
  return [
    { name: "pending", value: counts.pending || 0, label: "Menunggu" },
    { name: "accepted", value: counts.accepted || 0, label: "Diterima" },
    { name: "rejected", value: counts.rejected || 0, label: "Ditolak" },
  ];
}
