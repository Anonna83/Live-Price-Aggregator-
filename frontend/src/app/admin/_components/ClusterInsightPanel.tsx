"use client";

import { useState } from "react";
import { useEffect } from "react";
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
  result_count: number;
}

interface TooltipProps {
  text: string;
  children: React.ReactNode;
}

function Tooltip({ text, children }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-slate-800 text-white text-xs rounded-lg px-3 py-2 shadow-lg pointer-events-none">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
        </div>
      )}
    </div>
  );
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse h-36"
          />
        ))}
      </div>
    );
  }

  const totalClusters = data.length;
  const spikeClusters = data.filter((d) => d.is_spike).length;
  const regretClusters = data.filter((d) => d.is_regret).length;
  const deadClusters = data.filter(
    (d) => d.is_dead || d.result_count === 0
  ).length;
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
    const intent = d.intent ?? "Unknown";
    intentCounts[intent] = (intentCounts[intent] ?? 0) + 1;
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
      bg: "bg-slate-50",
      tooltip:
        "Total number of unique search query groups identified by DBSCAN clustering. Similar queries like 'iphone 17' and 'iphone17' are grouped into one cluster.",
    },
    {
      label: "Spike Clusters",
      value: spikeClusters,
      sub: spikeClusters > 0 ? "Needs attention" : "All normal",
      color: spikeClusters > 0 ? "text-red-600" : "text-emerald-600",
      bg: spikeClusters > 0 ? "bg-red-50" : "bg-emerald-50",
      tooltip:
        "Clusters where search volume suddenly increased. Detected by Isolation Forest anomaly detection. A spike may indicate a trending phone or viral news.",
    },
    {
      label: "Regret Queries",
      value: regretClusters,
      sub: "Users refined search",
      color: "text-amber-600",
      bg: "bg-amber-50",
      tooltip:
        "Queries where a user searched, got results, but searched again with a similar term within 5 minutes. Indicates the user was not satisfied with the initial results.",
    },
    {
      label: "Dead Queries",
      value: deadClusters,
      sub: "No results returned",
      color: deadClusters > 0 ? "text-red-600" : "text-emerald-600",
      bg: deadClusters > 0 ? "bg-red-50" : "bg-emerald-50",
      tooltip:
        "Queries that are searched repeatedly but return few or no results. These indicate gaps in scraper coverage — products that scrapers cannot find.",
    },
    {
      label: "High Quality",
      value: `${avgQuality}%`,
      sub: `${highQuality} of ${totalClusters} clusters`,
      color: avgQuality >= 50 ? "text-emerald-600" : "text-yellow-600",
      bg: avgQuality >= 50 ? "bg-emerald-50" : "bg-yellow-50",
      tooltip:
        "Percentage of clusters with a high quality score. Quality is calculated from result count, cluster size, and spike penalty. High quality means good scraper coverage.",
    },
    {
      label: "Largest Cluster",
      value: largest?.cluster_size ?? 0,
      sub: largest?.query ?? "--",
      color: "text-slate-800",
      bg: "bg-slate-50",
      tooltip:
        "The search query group with the most searches. This is the most popular product category being searched on the platform right now.",
    },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-slate-800 font-semibold">Cluster Insights</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            ML clustering summary — similar queries grouped together. Hover cards for details.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats.map((stat) => (
          <Tooltip key={stat.label} text={stat.tooltip}>
            <div
              className={`${stat.bg} rounded-xl p-6 flex flex-col gap-2 cursor-help transition-all hover:shadow-md hover:-translate-y-0.5`}
            >
              <p className="text-xs text-slate-500 font-medium tracking-wide">
                {stat.label}
              </p>
              <p className={`text-4xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-xs text-slate-400">{stat.sub}</p>
            </div>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}