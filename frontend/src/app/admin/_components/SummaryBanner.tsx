"use client";

import { useEffect, useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface TrendingItem {
  query: string;
  is_spike: boolean;
  cache_hit_rate?: number;
}

export default function SummaryBanner() {
  const [spikeCount, setSpikeCount] = useState(0);
  const [topSpike, setTopSpike] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/trending-ml`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d: TrendingItem[]) => {
        const spikes = d.filter((item) => item.is_spike);
        setSpikeCount(spikes.length);
        setTopSpike(spikes[0]?.query ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return null;

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-slate-800 font-semibold">System Status</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated ML alerts based on last hour search activity.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium flex-1 ${
            spikeCount > 0
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-700"
          }`}
        >
          <span className="text-lg">{spikeCount > 0 ? "⚠" : "✓"}</span>
          <span>
            {spikeCount > 0
              ? `${spikeCount} spike${spikeCount > 1 ? "s" : ""} detected in last hour${
                  topSpike ? ` — top: "${topSpike}"` : ""
                }`
              : "No search spikes detected in last hour"}
          </span>
        </div>
      </div>
    </div>
  );
}