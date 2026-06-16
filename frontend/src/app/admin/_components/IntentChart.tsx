"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface TrendingItem {
  intent: string;
  cluster_size: number;
}

const COLORS: Record<string, string> = {
  "Price Check": "#064e3b",
  "Comparison": "#0891b2",
  "Research": "#d97706",
  "Discovery": "#7c3aed",
};

export default function IntentChart() {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/trending-ml`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d: TrendingItem[]) => {
        const counts: Record<string, number> = {};
        d.forEach((item) => {
          counts[item.intent] = (counts[item.intent] ?? 0) + item.cluster_size;
        });
        const parsed = Object.entries(counts).map(([name, value]) => ({
          name,
          value,
        }));
        setData(parsed);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-64" />
    );
  }

  const total = data.reduce((sum, d) => sum + d.value, 0);

  const tooltipFormatter = (value: unknown): [string, string] => {
    if (value === undefined || value === null) return ["N/A", ""];
    const num = Number(value);
    const pct = total > 0 ? Math.round((num / total) * 100) : 0;
    return [`${num} searches (${pct}%)`, ""];
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-slate-800 font-semibold">Search Intent Distribution</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Classifies what users are looking for — Price Check, Comparison, Research, or Discovery.
          </p>
        </div>
        <span className="text-xs text-slate-400">{total} total searches</span>
      </div>
      <div className="flex flex-col md:flex-row items-center gap-6">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, index) => (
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
          {data.map((entry) => (
            <div key={entry.name} className="flex items-center justify-between gap-4">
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