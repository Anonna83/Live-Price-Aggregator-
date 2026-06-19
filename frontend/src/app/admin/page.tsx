"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { logout } from "@/lib/auth";

import MetricCards from "./_components/MetricCards";
import TrendingChart from "./_components/TrendingChart";
import ScraperTable from "./_components/ScraperTable";
import CacheFlushButton from "./_components/CacheFlushButton";
import SummaryBanner from "./_components/SummaryBanner";
import ClusterInsightPanel from "./_components/ClusterInsightPanel";
import IntentChart from "./_components/IntentChart";
import ReportDownload from "./_components/ReportDownload";
import WeeklySummaryBanner from "./_components/WeeklySummaryBanner";
import WeeklyMetricCards from "./_components/WeeklyMetricCards";
import WeeklyClusterInsight from "./_components/WeeklyClusterInsight";
import WeeklyTrendingChart from "./_components/WeeklyTrendingChart";
import WeeklyIntentChart from "./_components/WeeklyIntentChart";
import WeeklyBreakdownTable from "./_components/WeeklyBreakdownTable";
import ClickStatsPanel from "./_components/ClickStatsPanel";

function Tooltip({
  children,
  content,
}: {
  children: React.ReactNode;
  content: string;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPosition({
        top: rect.top - 10,
        left: rect.left + rect.width / 2,
      });
      setIsVisible(true);
    }
  };

  const handleMouseLeave = () => {
    setIsVisible(false);
  };

  return (
    <div
      ref={triggerRef}
      className="relative inline-block w-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {isVisible && (
        <div
          className="fixed z-[999] px-3 py-2 text-xs font-medium text-white bg-gray-900 rounded-lg shadow-2xl max-w-xs pointer-events-none"
          style={{
            top: position.top,
            left: position.left,
            transform: "translate(-50%, -100%)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {content}
          <div
            className="absolute bottom-0 left-1/2 w-2 h-2 bg-gray-900"
            style={{
              transform: "translate(-50%, 50%) rotate(45deg)",
              borderRight: "1px solid rgba(255,255,255,0.1)",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}
          />
        </div>
      )}
    </div>
  );
}

function Toast({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const configs = {
    success: {
      bg: "bg-gradient-to-r from-emerald-500 to-emerald-600",
      border: "border-emerald-300",
    },
    error: {
      bg: "bg-gradient-to-r from-rose-500 to-rose-600",
      border: "border-rose-300",
    },
    info: {
      bg: "bg-gradient-to-r from-blue-500 to-blue-600",
      border: "border-blue-300",
    },
  };

  const config = configs[type];

  return (
    <div className="fixed bottom-6 right-6 z-[999]">
      <div
        className={`${config.bg} text-white px-5 py-4 rounded-2xl shadow-2xl border ${config.border} flex items-center gap-3 min-w-[280px]`}
      >
        <span className="font-medium text-sm flex-1">{message}</span>
        <button
          onClick={onClose}
          className="text-white/70 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function useKeyboardShortcuts(
  handlers: Record<string, (e: KeyboardEvent) => void>
) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        const shortcut = `ctrl+${key}`;
        if (handlers[shortcut]) {
          e.preventDefault();
          handlers[shortcut](e);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlers]);
}

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeView, setActiveView] = useState<"daily" | "weekly">("daily");
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const overviewRef = useRef<HTMLDivElement>(null);
  const scrapersRef = useRef<HTMLDivElement>(null);
  const mlInsightsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      handleManualRefresh();
    }, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  useKeyboardShortcuts({
    "ctrl+r": () => handleManualRefresh(),
    "ctrl+l": () => handleLogout(),
    "ctrl+d": () => setActiveView("daily"),
    "ctrl+w": () => setActiveView("weekly"),
    "ctrl+1": () => scrollToSection(overviewRef, "overview"),
    "ctrl+2": () => scrollToSection(scrapersRef, "scrapers"),
    "ctrl+3": () => scrollToSection(mlInsightsRef, "ml-insights"),
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;
      const sections = [
        { id: "overview", ref: overviewRef },
        { id: "scrapers", ref: scrapersRef },
        { id: "ml-insights", ref: mlInsightsRef },
      ];
      for (const section of sections) {
        if (section.ref.current) {
          const { offsetTop, offsetHeight } = section.ref.current;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleLogout() {
    logout();
    setToast({ message: "Logged out successfully", type: "success" });
    setTimeout(() => router.push("/admin/login"), 500);
  }

  function handleManualRefresh() {
    setIsRefreshing(true);
    setRefreshKey((prev) => prev + 1);
    setLastRefresh(new Date());
    setToast({ message: "Dashboard refreshed successfully", type: "success" });
    setTimeout(() => setIsRefreshing(false), 800);
  }

  function scrollToSection(
    ref: React.RefObject<HTMLDivElement | null>,
    id: string
  ) {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(id);
      setSidebarOpen(false);
    }
  }

  const navLinks = [
    {
      id: "overview",
      label: "Overview",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      id: "scrapers",
      label: "Scrapers",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      id: "ml-insights",
      label: "ML Insights",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-[#064e3b] text-white p-2 rounded-lg shadow-md"
        aria-label="Toggle sidebar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col justify-between transition-transform duration-300 z-40 shadow-sm ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-[#064e3b]">
            <h1 className="text-white font-bold text-lg tracking-tight">
              TechPrice BD
            </h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/70 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="px-4 py-6">
            <p className="text-xs text-slate-400 font-medium px-2 mb-3 tracking-wider uppercase">
              Navigation
            </p>
            <div className="space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    if (link.id === "overview")
                      scrollToSection(overviewRef, link.id);
                    else if (link.id === "scrapers")
                      scrollToSection(scrapersRef, link.id);
                    else if (link.id === "ml-insights")
                      scrollToSection(mlInsightsRef, link.id);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeSection === link.id
                      ? "bg-[#064e3b] text-white shadow-md"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#064e3b]"
                  }`}
                >
                  {link.icon}
                  {link.label}
                  {activeSection === link.id && (
                    <span className="ml-auto w-1.5 h-5 bg-white/50 rounded-full" />
                  )}
                </button>
              ))}
            </div>
            <div className="mt-8 px-2">
              <p className="text-xs text-slate-400 font-medium mb-3 tracking-wider uppercase">
                System Status
              </p>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Auto-refresh</span>
                  <span
                    className={`font-medium text-xs ${
                      autoRefresh ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {autoRefresh ? "ON" : "OFF"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-slate-500">View</span>
                  <span className="font-medium text-xs text-slate-600 capitalize">
                    {activeView}
                  </span>
                </div>
              </div>
            </div>
          </nav>
        </div>
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium border border-emerald-200">
              PROTECTED
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#064e3b] flex items-center justify-center text-white text-xs font-bold">
                A
              </div>
              <span className="text-sm font-medium text-slate-700">Admin</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-slate-400 hover:text-red-500 transition-colors font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="lg:ml-64 flex-1 p-4 md:p-8 pt-16 lg:pt-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 mb-8 shadow-sm">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                    System Overview
                  </h1>
                  <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
                    LIVE
                  </span>
                </div>
                <p className="text-slate-500 text-sm mt-1 flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    Real-time status
                  </span>
                  <span className="w-px h-3 bg-slate-300" />
                  <span suppressHydrationWarning>
                    Last refresh: {lastRefresh.toLocaleTimeString()}
                  </span>
                  <span className="w-px h-3 bg-slate-300" />
                  <span className="text-xs text-slate-400">
                    <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono border border-slate-200">
                      Ctrl+R
                    </kbd>{" "}
                    refresh{" "}
                    <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono border border-slate-200">
                      Ctrl+L
                    </kbd>{" "}
                    logout
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-3 w-full lg:w-auto">
                <div className="flex justify-end">
                  <div className="flex items-center bg-slate-100 rounded-xl p-1.5 border border-slate-200 gap-1">
                    <button
                      onClick={() => setActiveView("daily")}
                      className={`flex items-center gap-2 text-sm px-6 py-2.5 rounded-lg font-semibold transition-all ${
                        activeView === "daily"
                          ? "bg-[#064e3b] text-white shadow-md"
                          : "text-slate-500 hover:text-slate-700 hover:bg-white"
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Daily View
                    </button>
                    <button
                      onClick={() => setActiveView("weekly")}
                      className={`flex items-center gap-2 text-sm px-6 py-2.5 rounded-lg font-semibold transition-all ${
                        activeView === "weekly"
                          ? "bg-[#064e3b] text-white shadow-md"
                          : "text-slate-500 hover:text-slate-700 hover:bg-white"
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      Weekly View
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <button
                    onClick={() => setAutoRefresh(!autoRefresh)}
                    className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-all ${
                      autoRefresh
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-white border border-gray-200 text-slate-600 hover:border-emerald-300"
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    {autoRefresh ? "Auto ON" : "Auto OFF"}
                  </button>
                  <button
                    onClick={handleManualRefresh}
                    disabled={isRefreshing}
                    className="flex items-center gap-2 bg-white border border-gray-200 hover:border-emerald-400 text-slate-700 text-sm font-medium px-4 py-2 rounded-lg transition-all disabled:opacity-60"
                  >
                    <svg
                      className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    {isRefreshing ? "Refreshing..." : "Refresh"}
                  </button>
                  <ReportDownload />
                  <CacheFlushButton
                    onFlushComplete={() =>
                      setToast({
                        message: "Cache flushed successfully",
                        type: "success",
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 1. Overview */}
        <div ref={overviewRef} className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-bold text-slate-800">Overview</h2>
            <span className="text-xs text-slate-400 font-mono bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
              Ctrl+1
            </span>
          </div>
          <p className="text-slate-500 text-sm mb-6">
            Real-time system metrics and alerts
          </p>
          {activeView === "daily" ? (
            <>
              <SummaryBanner key={`summary-${refreshKey}`} />
              <div className="mt-6">
                <MetricCards key={`metrics-${refreshKey}`} />
              </div>
              <div className="mt-6">
                <ClickStatsPanel key={`clicks-${refreshKey}`} activeView={activeView} />
              </div>
            </>
          ) : (
            <>
              <WeeklySummaryBanner />
              <div className="mt-6">
                <WeeklyMetricCards />
              </div>
              <div className="mt-6">
                <ClickStatsPanel key={`clicks-${refreshKey}`} activeView={activeView} />
              </div>
            </>
          )}
        </div>

        {/* 2. Scrapers */}
        <div ref={scrapersRef} className="scroll-mt-24 mt-12">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-bold text-slate-800">Scrapers</h2>
            <span className="text-xs text-slate-400 font-mono bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
              Ctrl+2
            </span>
          </div>
          <p className="text-slate-500 text-sm mb-6">
            Monitor scraper health and performance
          </p>
          {activeView === "daily" ? (
            <ScraperTable key={`scraper-${refreshKey}`} />
          ) : (
            <WeeklyBreakdownTable />
          )}
        </div>

        {/* 3. ML Insights */}
        <div ref={mlInsightsRef} className="scroll-mt-24 mt-12 pb-10">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-bold text-slate-800">ML Insights</h2>
            <span className="text-xs text-slate-400 font-mono bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
              Ctrl+3
            </span>
          </div>
          <p className="text-slate-500 text-sm mb-6">
            Cluster analysis and search patterns
          </p>
          {activeView === "daily" ? (
            <>
              <ClusterInsightPanel key={`cluster-${refreshKey}`} />
              <div className="mt-6">
                <Tooltip content="Top 10 query clusters by size. Bar color shows quality — green is high, orange is medium, grey is low. Red indicates a spike.">
                  <TrendingChart key={`trending-${refreshKey}`} />
                </Tooltip>
              </div>
              <div className="mt-6">
                <Tooltip content="Classifies what users are looking for — Price Check, Comparison, Research, or Discovery.">
                  <IntentChart key={`intent-${refreshKey}`} />
                </Tooltip>
              </div>
            </>
          ) : (
            <>
              <WeeklyClusterInsight />
              <div className="mt-6">
                <Tooltip content="Daily search volume for top 5 queries over the past 7 days.">
                  <WeeklyTrendingChart />
                </Tooltip>
              </div>
              <div className="mt-6">
                <Tooltip content="Combined search intent across all 7 days.">
                  <WeeklyIntentChart />
                </Tooltip>
              </div>
            </>
          )}
        </div>

        <div className="mt-12 pt-6 border-t border-gray-200 text-center">
          <p className="text-xs text-slate-400">
            TechPrice BD Admin Dashboard — P5 ML + Admin
          </p>
        </div>
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
