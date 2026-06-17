"use client";

import { useEffect, useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface Scraper {
  scraper_name: string;
  last_run_at: string | null;
  status: "success" | "fail";
  result_count: number;
  enabled: boolean;
  error_message: string | null;
}

export default function ScraperTable() {
  const [scrapers, setScrapers] = useState<Scraper[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/admin/scrapers`, {
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then((d) => {
        const parsed = Object.entries(d).map(([name, val]: [string, any]) => ({
          scraper_name: name.replace("search_", ""),
          last_run_at: val.last_run ?? null,
          status: val.last_status === "success" ? "success" : "fail" as "success" | "fail",
          result_count: val.last_result_count ?? 0,
          enabled: val.enabled ?? true,
          error_message: null,
        }));
        setScrapers(parsed);
        setLoading(false);
      })
      .catch(() => {
        setScrapers([]);
        setLoading(false);
      });
  }, []);

  function handleToggle(scraper: Scraper) {
    setToggling(scraper.scraper_name);
    fetch(`${API_BASE}/api/v1/admin/scrapers`, {
      method: "PATCH",
      headers: getAdminHeaders(),
      body: JSON.stringify({
        scraper_name: `search_${scraper.scraper_name}`,
        enabled: !scraper.enabled,
        }),
    })
      .then((r) => r.json())
      .then(() => {
        setScrapers((prev) =>
          prev.map((s) =>
            s.scraper_name === scraper.scraper_name
              ? { ...s, enabled: !s.enabled }
              : s
          )
        );
      })
      .finally(() => setToggling(null));
  }

  const filtered = scrapers.filter((s) =>
    s.scraper_name.toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse h-64" />
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-slate-800 font-semibold">Scraper Health</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Live status of all retailer scrapers. Use the toggle to enable or disable individual scrapers without redeploying.
          </p>
        </div>
        <input
          type="text"
          placeholder="Filter retailers..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 w-48"
        />
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-slate-400 py-8 text-center">
          {scrapers.length === 0
            ? "No scraper data available. Backend may be offline."
            : "No scrapers match your filter."}
        </p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 text-xs border-b border-gray-100">
              <th className="pb-3 font-medium">Retailer</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Last Scrape</th>
              <th className="pb-3 font-medium">Items Found</th>
              <th className="pb-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((scraper) => (
              <tr
                key={scraper.scraper_name}
                className="border-b border-gray-50 last:border-0"
              >
                <td className="py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                    {scraper.scraper_name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-medium text-slate-700 capitalize">
                    {scraper.scraper_name}
                  </span>
                </td>
                <td className="py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      scraper.status === "success"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        scraper.status === "success"
                          ? "bg-emerald-500"
                          : "bg-red-500"
                      }`}
                    />
                    {scraper.status === "success" ? "ONLINE" : "OFFLINE"}
                  </span>
                </td>
                <td className="py-3 text-slate-500">
                  {scraper.last_run_at
                    ? new Date(scraper.last_run_at).toLocaleString()
                    : "--"}
                </td>
                <td className="py-3 text-slate-700">
                  {scraper.status === "success"
                    ? (scraper.result_count ?? 0).toLocaleString()
                    : "--"}
                </td>
                <td className="py-3">
                  <button
                    onClick={() => handleToggle(scraper)}
                    disabled={toggling === scraper.scraper_name}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                      scraper.enabled
                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    {toggling === scraper.scraper_name
                      ? "..."
                      : scraper.enabled
                      ? "Disable"
                      : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}