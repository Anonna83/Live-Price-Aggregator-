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
  total_searches_today?: number;
  total_visitors_today?: number;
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
        {[1, 2, 3, 4, 5].map((i) => (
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
      label: "TOTAL SEARCHES TODAY",
      value: (data.total_searches_today ?? 0).toLocaleString(),
      sub: "Calendar day (UTC)",
      subColor: "text-slate-400",
      icon: (
        <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
    },
    {
      label: "UNIQUE VISITORS TODAY",
      value: (data.total_visitors_today ?? 0).toLocaleString(),
      sub: "Based on unique IPs",
      subColor: "text-slate-400",
      icon: (
        <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      label: "TOTAL SCRAPES TODAY",
      value: (data.total_scrapes_today ?? 0).toLocaleString(),
      sub: `${(data.vs_yesterday_pct ?? 0) >= 0 ? "+" : ""}${data.vs_yesterday_pct ?? 0}% vs yesterday`,
      subColor: (data.vs_yesterday_pct ?? 0) >= 0 ? "text-emerald-600" : "text-red-500",
      icon: (
        <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
    },
    {
      label: "ACTIVE SCRAPERS",
      value: `${data.active_scrapers ?? 0} / ${data.total_scrapers ?? 0}`,
      sub: "Live",
      subColor: "text-emerald-600",
      icon: (
        <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      label: "CACHE HIT RATE",
      value: `${data.cache_hit_rate ?? 0}%`,
      sub: (data.cache_hit_rate ?? 0) >= 90 ? "Optimal" : "Below target",
      subColor: (data.cache_hit_rate ?? 0) >= 90 ? "text-emerald-600" : "text-yellow-600",
      icon: (
        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  const maxCount = Math.max(...(data.top_searches?.map((s) => s.count) ?? [1]));

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-gray-200 rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-slate-500 font-medium tracking-wide">
                {card.label}
              </p>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800">{card.value}</p>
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
            Most searched queries today. Bar length shows relative volume.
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
