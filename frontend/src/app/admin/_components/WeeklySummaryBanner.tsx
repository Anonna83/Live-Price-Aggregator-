"use client";

import { useWeeklyData } from "../_hooks/useWeeklyData";

export default function WeeklySummaryBanner() {
  const { data, loading } = useWeeklyData();

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 animate-pulse h-16" />
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-6">
        <p className="text-sm text-slate-400">
          No weekly data available yet. Run the ML pipeline on multiple days to see weekly trends.
        </p>
      </div>
    );
  }

  const totalSpikes = data.reduce((sum, d) => sum + d.spike_count, 0);
  const totalDead = data.reduce((sum, d) => sum + d.dead_count, 0);
  const totalRegrets = data.reduce((sum, d) => sum + d.regret_count, 0);
  const dateRange = `${data[0].date} to ${data[data.length - 1].date}`;
  const worstDay = data.reduce((max, d) =>
    d.spike_count > max.spike_count ? d : max, data[0]
  );

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium flex-1 ${
          totalSpikes > 0
            ? "bg-red-50 border-red-200 text-red-700"
            : "bg-emerald-50 border-emerald-200 text-emerald-700"
        }`}
      >
        <span className="text-lg">{totalSpikes > 0 ? "⚠" : "✓"}</span>
        <div>
          <p>
            {totalSpikes > 0
              ? `${totalSpikes} spike${totalSpikes > 1 ? "s" : ""} detected this week — worst day: ${worstDay.date} (${worstDay.spike_count} spikes)`
              : "No spikes detected this week"}
          </p>
          <p className="text-xs opacity-70 mt-0.5">
            {totalDead} dead queries — {totalRegrets} regret queries — {dateRange}
          </p>
        </div>
      </div>
    </div>
  );
}