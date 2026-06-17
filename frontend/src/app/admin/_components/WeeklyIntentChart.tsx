"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useWeeklyData } from "../_hooks/useWeeklyData";

const COLORS: Record<string, string> = {
  "Price Check": "#064e3b",
  "Comparison": "#0891b2",
  "Research": "#d97706",
  "Discovery": "#7c3aed",
};

export default function WeeklyIntentChart() {
  const { data, loading } = useWeeklyData();

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-64" />
    );
  }

  if (data.length === 0) {
    return null;
  }

  const intentCounts: Record<string, number> = {};
  data.forEach((d) => {
    Object.entries(d.intent_distribution).forEach(([intent, count]) => {
      intentCounts[intent] = (intentCounts[intent] ?? 0) + count;
    });
  });

  const chartData = Object.entries(intentCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  const tooltipFormatter = (value: unknown): [string, string] => {
    if (value === undefined || value === null) return ["N/A", ""];
    const num = Number(value);
    const pct = total > 0 ? Math.round((num / total) * 100) : 0;
    return [`${num} searches (${pct}%)`, ""];
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="mb-4">
        <h2 className="text-slate-800 font-semibold">
          Weekly Intent Distribution
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Combined search intent across {data.length} days — {total} total searches.
        </p>
      </div>
      <div className="flex flex-col md:flex-row items-center gap-6">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={COLORS[entry.name] ?? "#94a3b8"}
                />
              ))}
            </Pie>
            <Tooltip formatter={tooltipFormatter as any} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-col gap-3 min-w-48">
          {chartData.map((entry) => (
            <div
              key={entry.name}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ background: COLORS[entry.name] ?? "#94a3b8" }}
                />
                <span className="text-sm text-slate-600">{entry.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-800">
                  {entry.value}
                </span>
                <span className="text-xs text-slate-400">
                  {Math.round((entry.value / total) * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}