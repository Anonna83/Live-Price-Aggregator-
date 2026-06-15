"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { logout } from "@/lib/auth";
import MetricCards from "./_components/MetricCards";
import TrendingChart from "./_components/TrendingChart";
import ScraperTable from "./_components/ScraperTable";
import CacheFlushButton from "./_components/CacheFlushButton";
import SummaryBanner from "./_components/SummaryBanner";
import ClusterInsightPanel from "./_components/ClusterInsightPanel";
import IntentChart from "./_components/IntentChart";
import ReportDownload from "./_components/ReportDownload";

function Toast({ message, type, onClose }: { message: string; type: "success" | "error" | "info"; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === "success" ? "bg-emerald-600" : type === "error" ? "bg-red-600" : "bg-blue-600";
  return (
    <div className={`fixed bottom-4 right-4 ${bgColor} text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-in slide-in-from-right-5`}>
      {message}
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1);
      setLastRefresh(new Date());
      setToast({ message: "Auto-refreshed dashboard", type: "info" });
    }, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  function handleLogout() {
    logout();
    setToast({ message: "Logged out successfully", type: "success" });
    setTimeout(() => router.push("/admin/login"), 500);
  }

  function handleManualRefresh() {
    setRefreshKey(prev => prev + 1);
    setLastRefresh(new Date());
    setToast({ message: "Dashboard refreshed", type: "success" });
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleManualRefresh();
      }
      if (e.key === 'l' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleLogout();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      {/* Mobile sidebar toggle button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-[#064e3b] text-white p-2 rounded-lg shadow-md"
        aria-label="Toggle sidebar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 
        flex flex-col justify-between transition-transform duration-300 z-40
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div>
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
            <h1 className="text-[#064e3b] font-bold text-lg">TechPrice BD</h1>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="px-4 py-4">
            <p className="text-xs text-slate-400 font-medium px-2 mb-2 tracking-wide">MAIN MENU</p>
            <div className="bg-[#064e3b] text-white rounded-lg px-3 py-2 text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              Dashboard
            </div>
          </nav>
        </div>
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
              PROTECTED
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#064e3b] flex items-center justify-center text-white text-xs font-bold">
                A
              </div>
              <span className="text-sm font-medium text-slate-700">Admin</span>
            </div>
            <button onClick={handleLogout} className="text-xs text-slate-400 hover:text-red-500 transition-colors">
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-64 flex-1 p-4 md:p-8 pt-16 lg:pt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">System Overview</h1>
            <p suppressHydrationWarning className="text-slate-500 text-sm mt-1">
              Real-time status — Last full refresh: {lastRefresh.toLocaleTimeString()}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Tip: Press <kbd className="px-1 bg-slate-100 rounded">Ctrl+R</kbd> to refresh,{" "}
              <kbd className="px-1 bg-slate-100 rounded">Ctrl+L</kbd> to logout
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors ${
                autoRefresh ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-white border border-gray-200 text-slate-600'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            </button>

            <button
              onClick={handleManualRefresh}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:border-emerald-400 text-slate-700 text-sm font-medium px-4 py-2 rounded-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>

            <ReportDownload />
            <CacheFlushButton onFlushComplete={() => setToast({ message: "Cache flushed successfully", type: "success" })} />
          </div>
        </div>

        <SummaryBanner key={`summary-${refreshKey}`} />
        <MetricCards key={`metrics-${refreshKey}`} />
        <ClusterInsightPanel key={`cluster-${refreshKey}`} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <TrendingChart key={`trending-${refreshKey}`} />
          <IntentChart key={`intent-${refreshKey}`} />
        </div>
        <ScraperTable key={`scraper-${refreshKey}`} />
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}