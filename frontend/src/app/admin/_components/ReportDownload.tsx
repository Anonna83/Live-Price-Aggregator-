"use client";

import { useState, useRef, useEffect } from "react";
import { getAdminHeaders } from "@/lib/auth";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export default function ReportDownload() {
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleDownload(mode: "daily" | "weekly") {
    setDropdownOpen(false);
    setLoading(true);
    try {
      if (mode === "daily") {
        setLoadingMsg("Generating daily report...");
        await downloadDailyReport();
      } else {
        setLoadingMsg("Generating weekly report...");
        await downloadWeeklyReport();
      }
    } catch {
      alert("Failed to generate report. Backend may be unavailable.");
    } finally {
      setLoading(false);
      setLoadingMsg("");
    }
  }

  async function downloadDailyReport() {
    const [metricsRes, trendingRes, scrapersRes, clicksRes] = await Promise.all([
      fetch(`${API_BASE}/api/v1/admin/metrics`, { headers: getAdminHeaders() }),
      fetch(`${API_BASE}/api/v1/admin/trending-ml`, { headers: getAdminHeaders() }),
      fetch(`${API_BASE}/api/v1/admin/scrapers`, { headers: getAdminHeaders() }),
      fetch(`${API_BASE}/api/v1/admin/click-stats?days=1`, { headers: getAdminHeaders() }),
    ]);

    const metrics = await metricsRes.json();
    const trending = await trendingRes.json();
    const scrapersRaw = await scrapersRes.json();
    const clicks = await clicksRes.json();

    const scrapers = Object.entries(scrapersRaw).map(([name, val]: [string, any]) => ({
      name: name.replace("search_", ""),
      status: val.last_status ?? "unknown",
      enabled: val.enabled,
      result_count: val.last_result_count ?? 0,
    }));

    const spikes = trending.filter((t: any) => t.is_spike);
    const dead = trending.filter((t: any) => t.is_dead);
    const regrets = trending.filter((t: any) => t.is_regret);

    const intentCounts: Record<string, number> = {};
    trending.forEach((t: any) => {
      intentCounts[t.intent] = (intentCounts[t.intent] ?? 0) + t.cluster_size;
    });

    const htmlContent = generateDailyHTML({ metrics, spikes, dead, regrets, intentCounts, trending, scrapers, clicks });
    await savePDF(htmlContent, `techprice-daily-report-${new Date().toISOString().slice(0, 10)}`);
  }

  async function downloadWeeklyReport() {
    const [weeklyRes, clicksRes] = await Promise.all([
      fetch(`${API_BASE}/api/v1/admin/weekly-snapshot`, { headers: getAdminHeaders() }),
      fetch(`${API_BASE}/api/v1/admin/click-stats?days=7`, { headers: getAdminHeaders() }),
    ]);

    const weeklyData: any[] = await weeklyRes.json();
    const clicks = await clicksRes.json();

    const totalSpikes = weeklyData.reduce((s, d) => s + d.spike_count, 0);
    const totalDead = weeklyData.reduce((s, d) => s + d.dead_count, 0);
    const totalRegrets = weeklyData.reduce((s, d) => s + d.regret_count, 0);
    const totalClusters = weeklyData.reduce((s, d) => s + d.total_clusters, 0);

    const intentCounts: Record<string, number> = {};
    weeklyData.forEach((day) => {
      Object.entries(day.intent_distribution ?? {}).forEach(([intent, count]: any) => {
        intentCounts[intent] = (intentCounts[intent] ?? 0) + count;
      });
    });

    const dateRange = weeklyData.length > 0
      ? `${weeklyData[0].date} to ${weeklyData[weeklyData.length - 1].date}`
      : "N/A";

    const htmlContent = generateWeeklyHTML({
      subtitle: `Period: ${dateRange} | Generated: ${new Date().toLocaleString()}`,
      totalSpikes,
      totalDead,
      totalRegrets,
      totalClusters,
      intentCounts,
      weeklyData,
      clicks,
    });

    await savePDF(htmlContent, `techprice-weekly-report-${new Date().toISOString().slice(0, 10)}`);
  }

  async function savePDF(htmlContent: string, filename: string) {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.top = "-9999px";
    iframe.style.left = "-9999px";
    iframe.style.width = "794px";
    iframe.style.height = "1123px";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
      document.body.removeChild(iframe);
      throw new Error("Could not access iframe document");
    }

    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();

    await new Promise(resolve => setTimeout(resolve, 800));

    const body = iframeDoc.body;
    const totalHeight = body.scrollHeight;

    const canvas = await html2canvas(body, {
      scale: 2,
      useCORS: true,
      logging: false,
      width: 794,
      height: totalHeight,
      windowWidth: 794,
      windowHeight: totalHeight,
    });

    document.body.removeChild(iframe);

    const imgData = canvas.toDataURL("image/jpeg", 0.98);
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(`${filename}.pdf`);
  }

  function generateDailyHTML({ metrics, spikes, dead, regrets, intentCounts, trending, scrapers, clicks }: any) {
    const now = new Date().toLocaleString();
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>TechPrice BD — Daily Report</title>
  ${commonStyles()}
</head>
<body>
  <h1>TechPrice BD — Daily Report</h1>
  <p class="meta">Generated: ${now} | Total clusters: ${trending.length}</p>

  <h2>System Metrics</h2>
  <div class="grid">
    <div class="card"><div class="card-label">Total Scrapes Today</div><div class="card-value">${metrics.total_scrapes_today ?? 0}</div></div>
    <div class="card"><div class="card-label">Active Scrapers</div><div class="card-value">${metrics.active_scrapers ?? 0} / ${metrics.total_scrapers ?? 0}</div></div>
    <div class="card"><div class="card-label">Cache Hit Rate</div><div class="card-value">${metrics.cache_hit_rate ?? 0}%</div></div>
  </div>

  <h2>ML Summary</h2>
  <div class="grid">
    <div class="card"><div class="card-label">Spikes Detected</div><div class="card-value" style="color:${spikes.length > 0 ? "#dc2626" : "#064e3b"}">${spikes.length}</div></div>
    <div class="card"><div class="card-label">Dead Queries</div><div class="card-value" style="color:${dead.length > 0 ? "#dc2626" : "#064e3b"}">${dead.length}</div></div>
    <div class="card"><div class="card-label">Regret Queries</div><div class="card-value" style="color:#d97706">${regrets.length}</div></div>
  </div>

  <h2>Buy Now Clicks — Today</h2>
  <div class="grid">
    <div class="card"><div class="card-label">Total Clicks</div><div class="card-value">${clicks.total_clicks ?? 0}</div></div>
    ${Object.entries(clicks.by_site ?? {}).slice(0, 2).map(([site, count]) =>
      `<div class="card"><div class="card-label">${site}</div><div class="card-value">${count}</div></div>`
    ).join("")}
  </div>

  <h2>Search Intent Distribution</h2>
  <table>
    <thead><tr><th>Intent</th><th>Searches</th></tr></thead>
    <tbody>${Object.entries(intentCounts).map(([intent, count]) => `<tr><td>${intent}</td><td>${count}</td></tr>`).join("")}</tbody>
  </table>

  <h2>Trending Queries</h2>
  <table>
    <thead><tr><th>Query</th><th>Intent</th><th>Quality</th><th>Cluster Size</th><th>Velocity</th><th>Spike</th><th>Dead</th></tr></thead>
    <tbody>
      ${trending.slice(0, 20).map((t: any) => `
        <tr>
          <td>${t.query}</td>
          <td>${t.intent}</td>
          <td><span class="badge ${t.quality_label === "High" ? "badge-green" : t.quality_label === "Medium" ? "badge-yellow" : "badge-red"}">${t.quality_label}</span></td>
          <td>${t.cluster_size}</td>
          <td>${t.velocity}%</td>
          <td>${t.is_spike ? '<span class="badge badge-red">Yes</span>' : "No"}</td>
          <td>${t.is_dead ? '<span class="badge badge-red">Yes</span>' : "No"}</td>
        </tr>`).join("")}
    </tbody>
  </table>

  <h2>Scraper Health</h2>
  <table>
    <thead><tr><th>Scraper</th><th>Status</th><th>Items Found</th><th>Enabled</th></tr></thead>
    <tbody>
      ${scrapers.map((s: any) => `
        <tr>
          <td>${s.name}</td>
          <td><span class="badge ${s.status === "success" ? "badge-green" : "badge-red"}">${s.status === "success" ? "Online" : "Offline"}</span></td>
          <td>${s.result_count}</td>
          <td>${s.enabled ? "Yes" : "No"}</td>
        </tr>`).join("")}
    </tbody>
  </table>

  <div class="footer">TechPrice BD Admin Report — Confidential</div>
</body>
</html>`;
  }

  function generateWeeklyHTML({ subtitle, totalSpikes, totalDead, totalRegrets, totalClusters, intentCounts, weeklyData, clicks }: any) {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>TechPrice BD — Weekly Report</title>
  ${commonStyles()}
</head>
<body>
  <h1>TechPrice BD — Weekly Report</h1>
  <p class="meta">${subtitle}</p>

  <h2>Weekly Overview</h2>
  <div class="grid">
    <div class="card"><div class="card-label">Total Clusters</div><div class="card-value">${totalClusters}</div></div>
    <div class="card"><div class="card-label">Total Spikes</div><div class="card-value" style="color:${totalSpikes > 0 ? "#dc2626" : "#064e3b"}">${totalSpikes}</div></div>
    <div class="card"><div class="card-label">Dead Queries</div><div class="card-value" style="color:${totalDead > 0 ? "#dc2626" : "#064e3b"}">${totalDead}</div></div>
  </div>
  <div class="grid">
    <div class="card"><div class="card-label">Regret Queries</div><div class="card-value" style="color:#d97706">${totalRegrets}</div></div>
    <div class="card"><div class="card-label">Buy Now Clicks</div><div class="card-value">${clicks.total_clicks ?? 0}</div></div>
    <div class="card"><div class="card-label">Click Period</div><div class="card-value" style="font-size:14px">${clicks.date_range ?? "N/A"}</div></div>
  </div>

  <h2>Day-by-Day Breakdown</h2>
  <table>
    <thead><tr><th>Date</th><th>Clusters</th><th>Spikes</th><th>Dead</th><th>Regrets</th><th>Top Query</th></tr></thead>
    <tbody>
      ${weeklyData.map((day: any) => `
        <tr>
          <td>${day.date}</td>
          <td>${day.total_clusters}</td>
          <td>${day.spike_count > 0 ? `<span class="badge badge-red">${day.spike_count}</span>` : "0"}</td>
          <td>${day.dead_count}</td>
          <td>${day.regret_count}</td>
          <td>${day.top_queries?.[0]?.query ?? "—"}</td>
        </tr>`).join("")}
    </tbody>
  </table>

  <h2>Search Intent Distribution</h2>
  <table>
    <thead><tr><th>Intent</th><th>Searches</th></tr></thead>
    <tbody>${Object.entries(intentCounts).map(([intent, count]) => `<tr><td>${intent}</td><td>${count}</td></tr>`).join("")}</tbody>
  </table>

  <h2>Buy Now Clicks by Site</h2>
  <table>
    <thead><tr><th>Site</th><th>Clicks</th></tr></thead>
    <tbody>${Object.entries(clicks.by_site ?? {}).map(([site, count]) => `<tr><td>${site}</td><td>${count}</td></tr>`).join("")}</tbody>
  </table>

  <h2>Top Clicked Queries</h2>
  <table>
    <thead><tr><th>Query</th><th>Clicks</th></tr></thead>
    <tbody>${(clicks.by_query ?? []).map((q: any) => `<tr><td>${q.query}</td><td>${q.clicks}</td></tr>`).join("")}</tbody>
  </table>

  <div class="footer">TechPrice BD Admin Report — Confidential</div>
</body>
</html>`;
  }

  function commonStyles() {
    return `<style>
      * { box-sizing: border-box; }
      body { font-family: Arial, sans-serif; color: #1e293b; padding: 40px; background: #f8fafc; margin: 0; }
      h1 { color: #064e3b; font-size: 24px; margin-bottom: 4px; }
      h2 { color: #064e3b; font-size: 16px; margin: 32px 0 12px; border-bottom: 2px solid #d1fae5; padding-bottom: 6px; }
      .meta { color: #94a3b8; font-size: 13px; margin-bottom: 32px; }
      .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
      .card { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; }
      .card-label { font-size: 11px; color: #94a3b8; font-weight: 600; text-transform: uppercase; margin-bottom: 6px; }
      .card-value { font-size: 26px; font-weight: 700; color: #1e293b; }
      table { width: 100%; border-collapse: collapse; background: white; margin-bottom: 8px; }
      th { background: #f1f5f9; padding: 10px 14px; text-align: left; font-size: 12px; color: #64748b; font-weight: 600; border: 1px solid #e2e8f0; }
      td { padding: 10px 14px; font-size: 13px; border: 1px solid #f1f5f9; }
      .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; }
      .badge-green { background: #d1fae5; color: #065f46; }
      .badge-red { background: #fee2e2; color: #991b1b; }
      .badge-yellow { background: #fef3c7; color: #92400e; }
      .footer { margin-top: 48px; color: #94a3b8; font-size: 12px; text-align: center; }
    </style>`;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        disabled={loading}
        className="flex items-center gap-2 bg-white border border-gray-200 hover:border-emerald-400 text-slate-700 hover:text-emerald-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-60"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        </svg>
        {loading ? loadingMsg : "Download Report"}
        {!loading && (
          <svg className={`w-3 h-3 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
          <button
            onClick={() => handleDownload("daily")}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Daily Report
          </button>
          <div className="border-t border-gray-100" />
          <button
            onClick={() => handleDownload("weekly")}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Weekly Report
          </button>
        </div>
      )}
    </div>
  );
}