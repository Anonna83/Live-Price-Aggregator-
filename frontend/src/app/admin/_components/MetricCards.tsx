"use client";

import { useEffect, useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface TopSearch {
  query: string;
  count: number;
}

interface Metrics {
  total_scrapes_today?: number;
  active_scrapers?: number;
  total_scrapers?: number;
  cache_hit_rate?: number;
  vs_yesterday_pct?: number;
  top_searches?: TopSearch[];
}

export default function MetricCards() {
  const [data, setData] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/metrics`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse h-28"
          />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm mb-8">
        Failed to load metrics. Backend may be unavailable.
      </div>
    );
  }

  const cards = [
    {
      label: "TOTAL SCRAPES TODAY",
      value: (data.total_scrapes_today ?? 0).toLocaleString(),
      sub: `${(data.vs_yesterday_pct ?? 0) >= 0 ? "+" : ""}${data.vs_yesterday_pct ?? 0}% vs yesterday`,
      subColor:
        (data.vs_yesterday_pct ?? 0) >= 0
          ? "text-emerald-600"
          : "text-red-500",
    },
    {
      label: "ACTIVE SCRAPERS",
      value: `${data.active_scrapers ?? 0} / ${data.total_scrapers ?? 0}`,
      sub: "Live",
      subColor: "text-emerald-600",
    },
    {
      label: "CACHE HIT RATE",
      value: `${data.cache_hit_rate ?? 0}%`,
      sub: (data.cache_hit_rate ?? 0) >= 90 ? "Optimal" : "Below target",
      subColor:
        (data.cache_hit_rate ?? 0) >= 90
          ? "text-emerald-600"
          : "text-yellow-600",
    },
  ];

  const maxCount = Math.max(
    ...(data.top_searches?.map((s) => s.count) ?? [1])
  );

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-gray-200 rounded-xl p-6"
          >
            <p className="text-xs text-slate-500 font-medium tracking-wide mb-2">
              {card.label}
            </p>
            <p className="text-3xl font-bold text-slate-800">{card.value}</p>
            <p className={`text-xs mt-1 ${card.subColor}`}>{card.sub}</p>
          </div>
        ))}
      </div>

      {data.top_searches && data.top_searches.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-xs text-slate-500 font-medium tracking-wide mb-1">
            TOP SEARCHES
          </p>
          <p className="text-xs text-slate-400 mb-4">
            Most searched queries in the last 168 hours. Bar length shows relative volume.
          </p>
          <div className="flex flex-col gap-3">
            {data.top_searches.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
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
                <span className="text-sm font-medium text-slate-700 w-28 truncate capitalize">
                  {item.query}
                </span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-[#064e3b] h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.round((item.count / maxCount) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-500 w-8 text-right">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}