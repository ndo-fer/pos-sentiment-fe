"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface SentimentChartDatum {
  key: "positive" | "neutral" | "negative";
  label: string;
  value: number;
  fill: string;
}

export interface RatingChartDatum {
  label: string;
  value: number;
  fill: string;
}

interface SentimentChartsProps {
  distributionData: SentimentChartDatum[];
  ratingData: RatingChartDatum[];
}

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid var(--border)",
  backgroundColor: "var(--popover)",
  color: "var(--popover-foreground)",
  boxShadow: "0 12px 32px rgba(15, 23, 42, 0.12)",
};

export function SentimentCharts({
  distributionData,
  ratingData,
}: SentimentChartsProps) {
  const totalReviews = distributionData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  if (totalReviews === 0) {
    return (
      <div className="flex h-[320px] items-center justify-center rounded-xl border border-dashed bg-muted/20 text-center">
        <div className="max-w-sm space-y-2 px-6">
          <p className="font-medium">Belum ada data sentimen</p>
          <p className="text-sm text-muted-foreground">
            Grafik akan muncul setelah pembeli mulai mengirim ulasan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_1fr]">
      <div className="space-y-4">
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={distributionData}
                dataKey="value"
                nameKey="label"
                innerRadius={72}
                outerRadius={98}
                paddingAngle={3}
                strokeWidth={0}
              >
                {distributionData.map((item) => (
                  <Cell key={item.key} fill={item.fill} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, item) => [
                  `${value} ulasan`,
                  item.payload?.label ?? "Sentimen",
                ]}
                contentStyle={tooltipStyle}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {distributionData.map((item) => (
            <div
              key={item.key}
              className="rounded-xl border bg-muted/20 px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.fill }}
                />
                <p className="text-sm font-medium">{item.label}</p>
              </div>
              <p className="mt-2 text-2xl font-semibold">{item.value}</p>
              <p className="text-xs text-muted-foreground">
                {Math.round((item.value / totalReviews) * 100)}% dari seluruh
                ulasan
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ratingData} margin={{ top: 8, right: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(value) => [`${value} ulasan`, "Rating"]}
                contentStyle={tooltipStyle}
              />
              <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                {ratingData.map((item) => (
                  <Cell key={item.label} fill={item.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border bg-muted/20 p-4">
          <p className="font-medium">Distribusi Rating</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Sebaran skor 1 sampai 5 bintang dari ulasan yang sudah dianalisis.
          </p>
        </div>
      </div>
    </div>
  );
}
