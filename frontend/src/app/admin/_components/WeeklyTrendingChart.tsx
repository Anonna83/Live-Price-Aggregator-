"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useWeeklyData } from "../_hooks/useWeeklyData";

const QUERY_COLORS = [
  "#064e3b",
  "#0891b2",
  "#d97706",
  "#7c3aed",
  "#dc2626",
  "#059669",
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const sorted = [...payload]
    .filter((p) => p.value != null)
    .sort((a, b) => a.value - b.value);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-4 text-xs min-w-52">
      <p className="font-bold text-slate-700 mb-3 text-sm">{label}</p>
      <div className="flex flex-col gap-2">
        {sorted.map((p: any) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
              <span className="text-slate-600 capitalize">{p.dataKey}</span>
            </div>
            <span className="font-bold text-slate-800">#{p.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WeeklyTrendingChart() {
  const { data, loading } = useWeeklyData();

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-80" />
    );
  }

  if (data.length === 0) return null;

  const allQueries: Record<string, number> = {};
  data.forEach((d) => {
    d.top_queries.forEach((q) => {
      allQueries[q.query] = (allQueries[q.query] ?? 0) + q.cluster_size;
    });
  });

  const top5Queries = Object.entries(allQueries)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([query]) => query);

  // প্রতিটা দিনে query গুলোকে rank করো (1 = most searched)
  const chartData = data.map((d) => {
    const entry: Record<string, any> = { date: d.date.slice(5) };

    const dayQueries = [...d.top_queries].sort(
      (a, b) => b.cluster_size - a.cluster_size
    );

    top5Queries.forEach((query) => {
      const rankIndex = dayQueries.findIndex((q) => q.query === query);
      entry[query] = rankIndex === -1 ? null : rankIndex + 1;
    });

    return entry;
  });

  const totalSpikes = data.reduce((sum, d) => sum + d.spike_count, 0);
  const maxRank = Math.max(
    ...chartData.flatMap((d) =>
      top5Queries.map((q) => d[q] ?? 0).filter(Boolean)
    )
  );

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-slate-800 font-semibold">Weekly Query Rankings</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Rank position of top 5 queries over {data.length} days — lower is better.
          </p>
        </div>
        {totalSpikes > 0 && (
          <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2.5 py-1 rounded-full font-medium">
            {totalSpikes} spike{totalSpikes > 1 ? "s" : ""} this week
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={chartData}
          margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            reversed
            domain={[1, maxRank + 1]}
            tickCount={maxRank + 1}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `#${v}`}
          />
          <Tooltip content={<CustomTooltip />} />
          {top5Queries.map((query, index) => (
            <Line
              key={query}
              type="monotone"
              dataKey={query}
              stroke={QUERY_COLORS[index % QUERY_COLORS.length]}
              strokeWidth={2.5}
              dot={{ r: 5, fill: QUERY_COLORS[index % QUERY_COLORS.length], strokeWidth: 2, stroke: "#fff" }}
              activeDot={{ r: 7, strokeWidth: 2, stroke: "#fff" }}
              connectNulls={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      <div className="flex items-center gap-4 mt-4 flex-wrap">
        {top5Queries.map((query, index) => (
          <div key={query} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: QUERY_COLORS[index % QUERY_COLORS.length] }}
            />
            <span className="text-xs text-slate-500 capitalize">{query}</span>
          </div>
        ))}
      </div>
    </div>
  );
}