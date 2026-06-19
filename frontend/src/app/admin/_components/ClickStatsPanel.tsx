"use client";

import { useEffect, useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface ClickStats {
  total_clicks: number;
  by_site: Record<string, number>;
  by_query: { query: string; clicks: number }[];
  date_range: string | null;
}

interface Props {
  activeView: "daily" | "weekly";
}

export default function ClickStatsPanel({ activeView }: Props) {
  const [stats, setStats] = useState<ClickStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);

    const days = activeView === "daily" ? 1 : 7;

    fetch(`${API_BASE}/api/v1/admin/click-stats?days=${days}`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d: ClickStats) => {
        setStats(d);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [activeView]);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 animate-pulse h-48" />
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-6">
        <p className="text-sm text-slate-400">
          Could not load click stats. Check backend connection.
        </p>
      </div>
    );
  }

  const siteEntries = Object.entries(stats.by_site).sort((a, b) => b[1] - a[1]);
  const maxSiteCount = siteEntries[0]?.[1] ?? 1;
  const maxQueryCount = stats.by_query[0]?.clicks ?? 1;

  const label = activeView === "daily" ? "Today" : "Last 7 days";

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-slate-800 font-semibold">Buy Now Clicks</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {stats.date_range ? `${label} — ${stats.date_range}` : label}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-slate-800">
            {stats.total_clicks.toLocaleString()}
          </p>
          <p className="text-xs text-slate-400">total clicks</p>
        </div>
      </div>

      {stats.total_clicks === 0 ? (
        <p className="text-sm text-slate-400 text-center py-6">
          No click data for this period. Buy Now tracking will populate once users start clicking.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* By Site */}
          <div>
            <p className="text-xs text-slate-500 font-medium mb-3 tracking-wide uppercase">
              Clicks by Site
            </p>
            <div className="flex flex-col gap-2.5">
              {siteEntries.map(([site, count]) => (
                <div key={site} className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 w-24 truncate capitalize font-medium">
                    {site}
                  </span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-[#064e3b] transition-all"
                      style={{
                        width: `${Math.round((count / maxSiteCount) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500 w-8 text-right">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* By Query */}
          <div>
            <p className="text-xs text-slate-500 font-medium mb-3 tracking-wide uppercase">
              Top Clicked Queries
            </p>
            <div className="flex flex-col gap-2.5">
              {stats.by_query.map((item, index) => (
                <div key={item.query} className="flex items-center gap-3">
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
                  <span className="text-sm text-slate-700 w-28 truncate capitalize font-medium">
                    {item.query}
                  </span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-amber-500 transition-all"
                      style={{
                        width: `${Math.round((item.clicks / maxQueryCount) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500 w-8 text-right">
                    {item.clicks}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
