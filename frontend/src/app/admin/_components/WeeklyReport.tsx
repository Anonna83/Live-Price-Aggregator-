"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface DaySnapshot {
  date: string;
  total_clusters: number;
  spike_count: number;
  dead_count: number;
  regret_count: number;
  intent_distribution: Record<string, number>;
  top_queries: { query: string; cluster_size: number }[];
}

export default function WeeklyReport() {
  const [data, setData] = useState<DaySnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"trend" | "top">("trend");

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/weekly-snapshot`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d: DaySnapshot[]) => {
        const sorted = [...d].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        setData(sorted);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-64" />
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h2 className="text-slate-800 font-semibold mb-1">Weekly Report</h2>
        <p className="text-xs text-slate-400">
          No weekly data yet. Data will appear after the ML pipeline runs on multiple days.
        </p>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    date: d.date.slice(5),
    spikes: d.spike_count,
    dead: d.dead_count,
    regrets: d.regret_count,
    clusters: d.total_clusters,
  }));

  const allQueries: Record<string, number> = {};
  data.forEach((d) => {
    d.top_queries.forEach((q) => {
      allQueries[q.query] = (allQueries[q.query] ?? 0) + q.cluster_size;
    });
  });

  const topWeeklyQueries = Object.entries(allQueries)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const maxCount = topWeeklyQueries[0]?.[1] ?? 1;

  const totalSpikes = data.reduce((sum, d) => sum + d.spike_count, 0);
  const totalDead = data.reduce((sum, d) => sum + d.dead_count, 0);
  const totalRegrets = data.reduce((sum, d) => sum + d.regret_count, 0);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-slate-800 font-semibold">Weekly Report</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Last {data.length} day{data.length > 1 ? "s" : ""} of ML activity —{" "}
            {data[0]?.date} to {data[data.length - 1]?.date}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("trend")}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === "trend"
                ? "bg-[#064e3b] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Trend
          </button>
          <button
            onClick={() => setActiveTab("top")}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === "top"
                ? "bg-[#064e3b] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Top Queries
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-red-50 border border-red-100 rounded-xl p-3">
          <p className="text-xs text-red-400 font-medium">Total Spikes</p>
          <p className="text-2xl font-bold text-red-600">{totalSpikes}</p>
          <p className="text-xs text-red-400">this period</p>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
          <p className="text-xs text-slate-400 font-medium">Dead Queries</p>
          <p className="text-2xl font-bold text-slate-600">{totalDead}</p>
          <p className="text-xs text-slate-400">no results returned</p>
        </div>
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
          <p className="text-xs text-amber-400 font-medium">Regret Queries</p>
          <p className="text-2xl font-bold text-amber-600">{totalRegrets}</p>
          <p className="text-xs text-amber-400">users refined search</p>
        </div>
      </div>

      {activeTab === "trend" && (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart
            data={chartData}
            margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="spikes"
              stroke="#dc2626"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="dead"
              stroke="#94a3b8"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="regrets"
              stroke="#d97706"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="clusters"
              stroke="#064e3b"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      {activeTab === "top" && (
        <div className="flex flex-col gap-3">
          {topWeeklyQueries.map(([query, count], index) => (
            <div key={query} className="flex items-center gap-3">
              <span
                className={`text-xs font-bold w-5 text-right ${
                  index === 0
                    ? "text-yellow-500"
                    : index === 1
                    ? "text-slate-400"
                    : index === 2
                    ? "text-amber-600"
                    : "text-slate-300"
                }`}
              >
                #{index + 1}
              </span>
              <span className="text-sm font-medium text-slate-700 w-32 truncate capitalize">
                {query}
              </span>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div
                  className="bg-[#064e3b] h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.round((count / maxCount) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-xs font-bold text-slate-500 w-8 text-right">
                {count}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}