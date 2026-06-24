"use client";

import { useEffect, useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface RetailerSummary {
  retailer: string;
  total_clicks: number;
  vs_yesterday_pct: number | null;
}

interface ProductClick {
  product_name: string;
  retailer: string;
  click_count: number;
  last_clicked_at: string;
}

function slugToTitle(slug: string | null | undefined): string {
  if (!slug || typeof slug !== "string" || slug.trim() === "") {
    return "Unknown Product";
  }
  return slug
    .trim()
    .split("-")
    .filter((word) => word.length > 0)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatTimestamp(iso: string | null | undefined): string {
  if (!iso) return "Unknown time";
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "Unknown time";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface Props {
  activeView: "daily" | "weekly";
}

export default function ClickStatsPanel({ activeView }: Props) {
  const [summary, setSummary] = useState<RetailerSummary[] | null>(null);
  const [products, setProducts] = useState<ProductClick[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);

    const days = activeView === "daily" ? 1 : 7;

    Promise.all([
      fetch(`${API_BASE}/api/v1/admin/buy-clicks/summary?days=${days}`, {
        headers: getAdminHeaders(),
      }).then((r) => r.json()),
      fetch(`${API_BASE}/api/v1/admin/buy-clicks?days=${days}`, {
        headers: getAdminHeaders(),
      }).then((r) => r.json()),
    ])
      .then(([summaryData, productsData]: [RetailerSummary[], ProductClick[]]) => {
        if (!Array.isArray(summaryData) || !Array.isArray(productsData)) {
          setError(true);
          setLoading(false);
          return;
        }
        setSummary(summaryData);
        setProducts(productsData);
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

  if (error || !summary || !products) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-6">
        <p className="text-sm text-slate-400">
          Could not load click stats. Check backend connection.
        </p>
      </div>
    );
  }

  const totalClicks = summary.reduce((sum, r) => sum + r.total_clicks, 0);
  const sortedSummary = [...summary].sort((a, b) => b.total_clicks - a.total_clicks);
  const maxRetailerCount = sortedSummary[0]?.total_clicks ?? 1;

  const topProducts = [...products]
    .sort((a, b) => b.click_count - a.click_count)
    .slice(0, 5);

  const periodLabel = activeView === "daily" ? "Today" : "Last 7 days";

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-slate-800 font-semibold">Buy Now Clicks</h2>
          <p className="text-xs text-slate-400 mt-0.5">{periodLabel}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-slate-800">
            {totalClicks.toLocaleString()}
          </p>
          <p className="text-xs text-slate-400">Total Clicks</p>
        </div>
      </div>

      {totalClicks === 0 ? (
        <p className="text-sm text-slate-400 text-center py-6">
          No click data yet. Buy Now tracking will populate once users start clicking.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Retailer Summary */}
          <div>
            <p className="text-xs text-slate-500 font-medium mb-3 tracking-wide uppercase">
              Clicks by Retailer
            </p>
            <div className="flex flex-col gap-2.5">
              {sortedSummary.map((r) => (
                <div key={r.retailer} className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 w-20 truncate capitalize font-medium">
                    {r.retailer}
                  </span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-[#064e3b] transition-all"
                      style={{
                        width: `${Math.round(
                          (r.total_clicks / maxRetailerCount) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500 w-8 text-right">
                    {r.total_clicks}
                  </span>
                  <span
                    className={`text-xs font-medium w-12 text-right ${
                      r.vs_yesterday_pct === null
                        ? "text-slate-300"
                        : r.vs_yesterday_pct >= 0
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}
                  >
                    {r.vs_yesterday_pct === null
                      ? "N/A"
                      : `${r.vs_yesterday_pct >= 0 ? "+" : ""}${r.vs_yesterday_pct.toFixed(1)}%`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Products */}
          <div>
            <p className="text-xs text-slate-500 font-medium mb-3 tracking-wide uppercase">
              Top Clicked Products
            </p>
            <div className="flex flex-col gap-2.5">
              {topProducts.map((item, index) => (
                <div
                  key={`${item.product_name ?? "unknown"}-${item.retailer}-${index}`}
                  className="flex items-center gap-3"
                >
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
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 truncate font-medium">
                      {slugToTitle(item.product_name)}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">
                      {item.retailer} &middot; {formatTimestamp(item.last_clicked_at)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-500 w-8 text-right">
                    {item.click_count}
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
