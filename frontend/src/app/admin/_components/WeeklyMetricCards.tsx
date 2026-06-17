"use client";

import { useWeeklyData } from "../_hooks/useWeeklyData";

export default function WeeklyMetricCards() {
  const { data, loading } = useWeeklyData();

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

  if (data.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm mb-8">
        No weekly data available.
      </div>
    );
  }

  const totalSearches = data.reduce(
    (sum, d) => sum + d.top_queries.reduce((s, q) => s + q.cluster_size, 0),
    0
  );

  const totalSpikes = data.reduce((sum, d) => sum + d.spike_count, 0);
  const totalDead = data.reduce((sum, d) => sum + d.dead_count, 0);
  const totalRegrets = data.reduce((sum, d) => sum + d.regret_count, 0);
  const totalClusters = data.reduce((sum, d) => sum + d.total_clusters, 0);
  const avgClusters = Math.round(totalClusters / data.length);

  const allQueries: Record<string, number> = {};
  data.forEach((d) => {
    d.top_queries.forEach((q) => {
      allQueries[q.query] = (allQueries[q.query] ?? 0) + q.cluster_size;
    });
  });
  const topQuery = Object.entries(allQueries).sort((a, b) => b[1] - a[1])[0];

  const cards = [
    {
      label: "TOTAL SEARCHES THIS WEEK",
      value: totalSearches.toLocaleString(),
      sub: `Avg ${Math.round(totalSearches / data.length)} per day`,
      subColor: "text-emerald-600",
    },
    {
      label: "SPIKES / DEAD / REGRETS",
      value: `${totalSpikes} / ${totalDead} / ${totalRegrets}`,
      sub: `Over ${data.length} days`,
      subColor:
        totalSpikes > 0 ? "text-red-500" : "text-emerald-600",
    },
    {
      label: "TOP QUERY THIS WEEK",
      value: topQuery?.[0] ?? "--",
      sub: topQuery ? `${topQuery[1]} total searches` : "",
      subColor: "text-emerald-600",
    },
  ];

  const maxCount = topQuery?.[1] ?? 1;
  const topQueries = Object.entries(allQueries)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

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
            <p className="text-3xl font-bold text-slate-800 truncate">
              {card.value}
            </p>
            <p className={`text-xs mt-1 ${card.subColor}`}>{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <p className="text-xs text-slate-500 font-medium tracking-wide mb-1">
          TOP SEARCHES THIS WEEK
        </p>
        <p className="text-xs text-slate-400 mb-4">
          Combined search volume across all {data.length} days. Bar length shows relative volume.
        </p>
        <div className="flex flex-col gap-3">
          {topQueries.map(([query, count], index) => (
            <div key={query} className="flex items-center gap-3">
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
                {query}
              </span>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div
                  className="bg-[#064e3b] h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.round((count / maxCount) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-xs font-bold text-slate-500 w-8 text-right">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}