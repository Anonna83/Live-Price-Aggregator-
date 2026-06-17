"use client";

import { useWeeklyData } from "../_hooks/useWeeklyData";

export default function WeeklyClusterInsight() {
  const { data, loading } = useWeeklyData();

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-48" />
    );
  }

  if (data.length === 0) {
    return null;
  }

  const totalClusters = data.reduce((sum, d) => sum + d.total_clusters, 0);
  const avgClusters = Math.round(totalClusters / data.length);
  const totalSpikes = data.reduce((sum, d) => sum + d.spike_count, 0);
  const totalDead = data.reduce((sum, d) => sum + d.dead_count, 0);
  const totalRegrets = data.reduce((sum, d) => sum + d.regret_count, 0);

  const allQueries: Record<string, number> = {};
  data.forEach((d) => {
    d.top_queries.forEach((q) => {
      allQueries[q.query] = (allQueries[q.query] ?? 0) + q.cluster_size;
    });
  });
  const largestQuery = Object.entries(allQueries).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const totalSearches = data.reduce(
    (sum, d) => sum + d.top_queries.reduce((s, q) => s + q.cluster_size, 0),
    0
  );
  const diversity = totalSearches
    ? Math.round((totalClusters / totalSearches) * 100)
    : 0;

  const intentCounts: Record<string, number> = {};
  data.forEach((d) => {
    Object.entries(d.intent_distribution).forEach(([intent, count]) => {
      intentCounts[intent] = (intentCounts[intent] ?? 0) + count;
    });
  });

  const highQualityDays = data.filter((d) =>
    d.top_queries.some((q) => q.quality_label === "High")
  ).length;

  const stats = [
    {
      label: "Total Clusters",
      value: totalClusters,
      sub: `Avg ${avgClusters} per day`,
      color: "text-slate-800",
    },
    {
      label: "Spike Clusters",
      value: totalSpikes,
      sub: totalSpikes > 0 ? "Needs attention" : "All normal",
      color: totalSpikes > 0 ? "text-red-600" : "text-emerald-600",
    },
    {
      label: "Regret Queries",
      value: totalRegrets,
      sub: "Users refined search",
      color: "text-amber-600",
    },
    {
      label: "Dead Queries",
      value: totalDead,
      sub: "No results returned",
      color: totalDead > 0 ? "text-red-600" : "text-emerald-600",
    },
    {
      label: "High Quality Days",
      value: `${highQualityDays}/${data.length}`,
      sub: "Days with high quality clusters",
      color:
        highQualityDays >= data.length / 2
          ? "text-emerald-600"
          : "text-yellow-600",
    },
    {
      label: "Largest Cluster",
      value: largestQuery?.[1] ?? 0,
      sub: largestQuery?.[0] ?? "--",
      color: "text-slate-800",
    },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-slate-800 font-semibold">Weekly Cluster Insights</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Aggregated ML clustering data across {data.length} days. Diversity score measures how varied the search patterns are.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {Object.entries(intentCounts).map(([intent, count]) => (
            <span
              key={intent}
              className="text-xs bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full"
            >
              {intent}: {count}
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-slate-50 rounded-xl p-4 flex flex-col gap-1"
          >
            <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-400">{stat.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}