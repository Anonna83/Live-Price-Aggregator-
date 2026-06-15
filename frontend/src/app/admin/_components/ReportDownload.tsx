"use client";

import { useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export default function ReportDownload() {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);

    try {
      const [metricsRes, trendingRes, scrapersRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/admin/metrics`, { headers: getAdminHeaders() }),
        fetch(`${API_BASE}/api/v1/admin/trending-ml`, { headers: getAdminHeaders() }),
        fetch(`${API_BASE}/api/v1/admin/scrapers`, { headers: getAdminHeaders() }),
      ]);

      const metrics = await metricsRes.json();
      const trending = await trendingRes.json();
      const scrapersRaw = await scrapersRes.json();

      const scrapers = Object.entries(scrapersRaw).map(([name, val]: [string, any]) => ({
        name: name.replace("search_", ""),
        status: val.last_status ?? "unknown",
        enabled: val.enabled,
        result_count: val.last_result_count ?? 0,
      }));

      const now = new Date().toLocaleString();
      const spikes = trending.filter((t: any) => t.is_spike);
      const dead = trending.filter((t: any) => t.is_dead);
      const regrets = trending.filter((t: any) => t.is_regret);

      const intentCounts: Record<string, number> = {};
      trending.forEach((t: any) => {
        intentCounts[t.intent] = (intentCounts[t.intent] ?? 0) + t.cluster_size;
      });

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8"/>
          <title>TechPrice BD — Admin Report</title>
          <style>
            body { font-family: Inter, sans-serif; color: #1e293b; padding: 40px; background: #f8fafc; }
            h1 { color: #064e3b; font-size: 24px; margin-bottom: 4px; }
            h2 { color: #064e3b; font-size: 16px; margin: 32px 0 12px; border-bottom: 2px solid #d1fae5; padding-bottom: 6px; }
            .meta { color: #94a3b8; font-size: 13px; margin-bottom: 32px; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
            .card { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
            .card-label { font-size: 11px; color: #94a3b8; font-weight: 600; text-transform: uppercase; margin-bottom: 6px; }
            .card-value { font-size: 28px; font-weight: 700; color: #1e293b; }
            table { width: 100%; border-collapse: collapse; background: white; border-radius: 12px; overflow: hidden; }
            th { background: #f1f5f9; padding: 10px 14px; text-align: left; font-size: 12px; color: #64748b; font-weight: 600; }
            td { padding: 10px 14px; font-size: 13px; border-bottom: 1px solid #f1f5f9; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; }
            .badge-green { background: #d1fae5; color: #065f46; }
            .badge-red { background: #fee2e2; color: #991b1b; }
            .badge-yellow { background: #fef3c7; color: #92400e; }
            .footer { margin-top: 48px; color: #94a3b8; font-size: 12px; text-align: center; }
          </style>
        </head>
        <body>
          <h1>TechPrice BD — Admin Report</h1>
          <p class="meta">Generated: ${now} | Total clusters: ${trending.length}</p>

          <h2>System Metrics</h2>
          <div class="grid">
            <div class="card">
              <div class="card-label">Total Scrapes Today</div>
              <div class="card-value">${metrics.total_scrapes_today ?? 0}</div>
            </div>
            <div class="card">
              <div class="card-label">Active Scrapers</div>
              <div class="card-value">${metrics.active_scrapers ?? 0} / ${metrics.total_scrapers ?? 0}</div>
            </div>
            <div class="card">
              <div class="card-label">Cache Hit Rate</div>
              <div class="card-value">${metrics.cache_hit_rate ?? 0}%</div>
            </div>
          </div>

          <h2>ML Summary</h2>
          <div class="grid">
            <div class="card">
              <div class="card-label">Spikes Detected</div>
              <div class="card-value" style="color:${spikes.length > 0 ? '#dc2626' : '#064e3b'}">${spikes.length}</div>
            </div>
            <div class="card">
              <div class="card-label">Dead Queries</div>
              <div class="card-value" style="color:${dead.length > 0 ? '#dc2626' : '#064e3b'}">${dead.length}</div>
            </div>
            <div class="card">
              <div class="card-label">Regret Queries</div>
              <div class="card-value" style="color:#d97706">${regrets.length}</div>
            </div>
          </div>

          <h2>Search Intent Distribution</h2>
          <table>
            <thead><tr><th>Intent</th><th>Searches</th></tr></thead>
            <tbody>
              ${Object.entries(intentCounts)
                .map(([intent, count]) => `<tr><td>${intent}</td><td>${count}</td></tr>`)
                .join("")}
            </tbody>
          </table>

          <h2>Trending Queries</h2>
          <table>
            <thead>
              <tr>
                <th>Query</th>
                <th>Intent</th>
                <th>Quality</th>
                <th>Cluster Size</th>
                <th>Velocity</th>
                <th>Spike</th>
                <th>Dead</th>
              </tr>
            </thead>
            <tbody>
              ${trending
                .slice(0, 20)
                .map(
                  (t: any) => `
                <tr>
                  <td>${t.query}</td>
                  <td>${t.intent}</td>
                  <td>
                    <span class="badge ${
                      t.quality_label === "High"
                        ? "badge-green"
                        : t.quality_label === "Medium"
                        ? "badge-yellow"
                        : "badge-red"
                    }">${t.quality_label}</span>
                  </td>
                  <td>${t.cluster_size}</td>
                  <td>${t.velocity}%</td>
                  <td>${t.is_spike ? '<span class="badge badge-red">Yes</span>' : "No"}</td>
                  <td>${t.is_dead ? '<span class="badge badge-red">Yes</span>' : "No"}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>

          <h2>Scraper Health</h2>
          <table>
            <thead>
              <tr><th>Scraper</th><th>Status</th><th>Items Found</th><th>Enabled</th></tr>
            </thead>
            <tbody>
              ${scrapers
                .map(
                  (s) => `
                <tr>
                  <td>${s.name}</td>
                  <td><span class="badge ${s.status === "success" ? "badge-green" : "badge-red"}">${s.status === "success" ? "Online" : "Offline"}</span></td>
                  <td>${s.result_count}</td>
                  <td>${s.enabled ? "Yes" : "No"}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>

          <div class="footer">TechPrice BD Admin Report — Confidential</div>
        </body>
        </html>
      `;

      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `techprice-report-${new Date().toISOString().slice(0, 10)}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Failed to generate report. Backend may be unavailable.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="flex items-center gap-2 bg-white border border-gray-200 hover:border-emerald-400 text-slate-700 hover:text-emerald-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-60"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      </svg>
      {loading ? "Generating..." : "Download Report"}
    </button>
  );
}