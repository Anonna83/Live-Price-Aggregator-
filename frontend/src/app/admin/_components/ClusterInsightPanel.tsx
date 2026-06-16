"use client";

import { useEffect, useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface TrendingItem {
  query: string;
  cluster_size: number;
  is_spike: boolean;
  quality_label: "High" | "Medium" | "Low";
  intent: string;
  is_regret: boolean;
  is_dead: boolean;
  dead_severity: string | null;
  velocity: number;
}

export default function ClusterInsightPanel() {
  const [data, setData] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/trending-ml`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d: TrendingItem[]) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-48" />
    );
  }

  const totalClusters = data.length;
  const spikeClusters = data.filter((d) => d.is_spike).length;
  const regretClusters = data.filter((d) => d.is_regret).length;
  const deadClusters = data.filter((d) => d.is_dead).length;
  const highQuality = data.filter((d) => d.quality_label === "High").length;
  const avgQuality = data.length
    ? Math.round((highQuality / totalClusters) * 100)
    : 0;

  const largest = data.reduce(
    (max, d) => (d.cluster_size > (max?.cluster_size ?? 0) ? d : max),
    data[0]
  );

  const intentCounts: Record<string, number> = {};
  data.forEach((d) => {
    intentCounts[d.intent] = (intentCounts[d.intent] ?? 0) + 1;
  });

  const totalSearches = data.reduce((sum, d) => sum + d.cluster_size, 0);
  const diversity = totalClusters
    ? Math.round((totalClusters / totalSearches) * 100)
    : 0;

  const stats = [
    {
      label: "Total Clusters",
      value: totalClusters,
      sub: `${diversity}% diversity score`,
      color: "text-slate-800",
    },
    {
      label: "Spike Clusters",
      value: spikeClusters,
      sub: spikeClusters > 0 ? "Needs attention" : "All normal",
      color: spikeClusters > 0 ? "text-red-600" : "text-emerald-600",
    },
    {
      label: "Regret Queries",
      value: regretClusters,
      sub: "Users refined search",
      color: "text-amber-600",
    },
    {
      label: "Dead Queries",
      value: deadClusters,
      sub: "No results returned",
      color: deadClusters > 0 ? "text-red-600" : "text-emerald-600",
    },
    {
      label: "High Quality",
      value: `${avgQuality}%`,
      sub: `${highQuality} of ${totalClusters} clusters`,
      color: avgQuality >= 50 ? "text-emerald-600" : "text-yellow-600",
    },
    {
      label: "Largest Cluster",
      value: largest?.cluster_size ?? 0,
      sub: largest?.query ?? "--",
      color: "text-slate-800",
    },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-slate-800 font-semibold">Cluster Insights</h2>
        <div className="flex items-center gap-2">
          {Object.entries(intentCounts).map(([intent, count]) => (
            <span
              key={intent}
              className="text-xs bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full"
            >
              {intent}: {count}
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-slate-50 rounded-xl p-4 flex flex-col gap-1"
          >
            <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-400">{stat.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}