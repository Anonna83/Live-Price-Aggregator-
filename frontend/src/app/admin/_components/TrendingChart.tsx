"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface TrendingItem {
  query: string;
  cluster_size: number;
  is_spike: boolean;
  z_score: number | null;
  baseline_mean: number;
  current_count: number;
  quality_score: number;
  quality_label: "High" | "Medium" | "Low";
  velocity: number;
  intent: string;
  is_regret: boolean;
  is_dead: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
}

function QualityBadge({ label }: { label: "High" | "Medium" | "Low" }) {
  const styles = {
    High: "bg-emerald-100 text-emerald-700",
    Medium: "bg-yellow-100 text-yellow-700",
    Low: "bg-red-100 text-red-600",
  };
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${styles[label]}`}>
      {label}
    </span>
  );
}

function VelocityArrow({ velocity }: { velocity: number }) {
  if (velocity > 0) return <span className="text-emerald-500 font-bold">+{velocity}%</span>;
  if (velocity < 0) return <span className="text-red-500 font-bold">{velocity}%</span>;
  return <span className="text-slate-400">0%</span>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const item: TrendingItem = payload[0].payload;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs min-w-52">
      <div className="flex items-center justify-between mb-2">
        <p className="font-bold text-slate-800 capitalize flex items-center gap-1">
          {item.is_spike && <span className="text-red-500 font-bold">!</span>}
          {item.query}
        </p>
        <div className="flex items-center gap-1">
          {item.is_spike && (
            <span className="bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full text-xs font-medium">
              SPIKE
            </span>
          )}
          <QualityBadge label={item.quality_label} />
        </div>
      </div>
      <div className="flex flex-col gap-1 text-slate-500">
        <div className="flex justify-between">
          <span>Intent</span>
          <span className="font-medium text-slate-700">{item.intent}</span>
        </div>
        <div className="flex justify-between">
          <span>Velocity</span>
          <VelocityArrow velocity={item.velocity} />
        </div>
        <div className="flex justify-between">
          <span>Quality score</span>
          <span className="font-medium text-slate-700">{item.quality_score}</span>
        </div>
        <div className="flex justify-between">
          <span>Cluster size</span>
          <span className="font-medium text-slate-700">{item.cluster_size}</span>
        </div>
        <div className="flex justify-between">
          <span>Current count</span>
          <span className="font-medium text-slate-700">{item.current_count}</span>
        </div>
        <div className="flex justify-between">
          <span>Baseline mean</span>
          <span className="font-medium text-slate-700">{item.baseline_mean.toFixed(2)}</span>
        </div>
        {item.z_score !== null && (
          <div className="flex justify-between">
            <span>Z-score</span>
            <span className={`font-medium ${Math.abs(item.z_score) > 2 ? "text-red-600" : "text-slate-700"}`}>
              {item.z_score.toFixed(2)}
            </span>
          </div>
        )}
        <div className="flex justify-between border-t border-gray-100 pt-1 mt-1">
          <span>Regret</span>
          <span className={item.is_regret ? "text-amber-600 font-medium" : "text-slate-400"}>
            {item.is_regret ? "Yes" : "No"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Dead query</span>
          <span className={item.is_dead ? "text-red-600 font-medium" : "text-slate-400"}>
            {item.is_dead ? "Yes" : "No"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function TrendingChart() {
  const [data, setData] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/trending-ml`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d: TrendingItem[]) => {
        setData(d.slice(0, 10));
        setLastUpdated(new Date().toLocaleTimeString());
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-64" />;
  }

  const spikeCount = data.filter((d) => d.is_spike).length;
  const highCount = data.filter((d) => d.quality_label === "High").length;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-slate-800 font-semibold">Trending Queries</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Top 10 query clusters by size. Bar color shows quality — green is high, orange is medium, grey is low. Red indicates a detected spike.
          </p>
          {lastUpdated && (
            <p className="text-xs text-slate-300 mt-0.5">Last updated: {lastUpdated}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {spikeCount > 0 && (
            <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2.5 py-1 rounded-full font-medium">
              {spikeCount} spike{spikeCount > 1 ? "s" : ""}
            </span>
          )}
          <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
            {highCount} high quality
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 40 }}>
          <XAxis dataKey="query" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" interval={0} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="cluster_size" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={
                  entry.is_spike ? "#dc2626"
                  : entry.quality_label === "High" ? "#064e3b"
                  : entry.quality_label === "Medium" ? "#d97706"
                  : "#94a3b8"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-3">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#064e3b]" />
          <span className="text-xs text-slate-400">High quality</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-amber-600" />
          <span className="text-xs text-slate-400">Medium quality</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-slate-400" />
          <span className="text-xs text-slate-400">Low quality</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-red-500" />
          <span className="text-xs text-slate-400">Spike</span>
        </div>
      </div>
    </div>
  );
}