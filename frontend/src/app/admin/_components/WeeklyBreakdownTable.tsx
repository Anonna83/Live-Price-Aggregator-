"use client";

import React, { useState } from "react";
import { useWeeklyData } from "../_hooks/useWeeklyData";

export default function WeeklyBreakdownTable() {
  const { data, loading } = useWeeklyData();
  const [expanded, setExpanded] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 animate-pulse h-64" />
    );
  }

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
      <div className="mb-4">
        <h2 className="text-slate-800 font-semibold">Day-by-Day Breakdown</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Click any row to see that day's top queries.
        </p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-slate-500 text-xs border-b border-gray-100">
            <th className="pb-3 font-medium">Date</th>
            <th className="pb-3 font-medium">Clusters</th>
            <th className="pb-3 font-medium">Spikes</th>
            <th className="pb-3 font-medium">Dead</th>
            <th className="pb-3 font-medium">Regrets</th>
            <th className="pb-3 font-medium">Top Query</th>
          </tr>
        </thead>
        <tbody>
          {[...data].reverse().map((day) => {
            const topQuery = day.top_queries[0];
            const isExpanded = expanded === day.date;

            return (
              <React.Fragment key={day.date}>
                <tr
                  key={day.date}
                  onClick={() => setExpanded(isExpanded ? null : day.date)}
                  className="border-b border-gray-50 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <td className="py-3 font-medium text-slate-700">
                    <div className="flex items-center gap-2">
                      <svg
                        className={`w-3 h-3 text-slate-400 transition-transform ${isExpanded ? "rotate-90" : ""
                          }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                      {day.date}
                    </div>
                  </td>
                  <td className="py-3 text-slate-600">{day.total_clusters}</td>
                  <td className="py-3">
                    {day.spike_count > 0 ? (
                      <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-medium">
                        {day.spike_count} spike{day.spike_count > 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span className="text-emerald-600 text-xs font-medium">
                        None
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    {day.dead_count > 0 ? (
                      <span className="text-red-500 text-xs font-medium">
                        {day.dead_count}
                      </span>
                    ) : (
                      <span className="text-emerald-600 text-xs font-medium">
                        0
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-amber-600 text-xs font-medium">
                    {day.regret_count}
                  </td>
                  <td className="py-3">
                    {topQuery ? (
                      <div className="flex items-center gap-2">
                        <span className="text-slate-700 capitalize font-medium">
                          {topQuery.query}
                        </span>
                        <span className="text-xs text-slate-400">
                          ({topQuery.cluster_size})
                        </span>
                        {topQuery.is_spike && (
                          <span className="bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full text-xs font-medium">
                            spike
                          </span>
                        )}
                      </div>
                    ) : (
                      "--"
                    )}
                  </td>
                </tr>
                {isExpanded && (
                  <tr key={`${day.date}-expanded`}>
                    <td colSpan={6} className="pb-4 px-6">
                      <div className="bg-slate-50 rounded-xl p-4">
                        <p className="text-xs text-slate-500 font-medium mb-3 tracking-wide">
                          TOP QUERIES — {day.date}
                        </p>
                        <div className="flex flex-col gap-2">
                          {day.top_queries.map((q, index) => {
                            const max = day.top_queries[0]?.cluster_size ?? 1;
                            return (
                              <div
                                key={q.query}
                                className="flex items-center gap-3"
                              >
                                <span
                                  className={`text-xs font-bold w-5 text-right ${index === 0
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
                                <span className="text-sm text-slate-700 w-32 truncate capitalize font-medium">
                                  {q.query}
                                </span>
                                <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                                  <div
                                    className={`h-1.5 rounded-full ${q.is_spike
                                        ? "bg-red-500"
                                        : q.quality_label === "High"
                                          ? "bg-[#064e3b]"
                                          : q.quality_label === "Medium"
                                            ? "bg-amber-500"
                                            : "bg-slate-400"
                                      }`}
                                    style={{
                                      width: `${Math.round(
                                        (q.cluster_size / max) * 100
                                      )}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-xs font-bold text-slate-500 w-6 text-right">
                                  {q.cluster_size}
                                </span>
                                <span
                                  className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${q.quality_label === "High"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : q.quality_label === "Medium"
                                        ? "bg-yellow-100 text-yellow-700"
                                        : "bg-red-100 text-red-600"
                                    }`}
                                >
                                  {q.quality_label}
                                </span>
                                <span className="text-xs text-slate-400 w-16 truncate">
                                  {q.intent}
                                </span>
                                {q.velocity !== 0 && (
                                  <span
                                    className={`text-xs font-medium ${q.velocity > 0
                                        ? "text-emerald-600"
                                        : "text-red-500"
                                      }`}
                                  >
                                    {q.velocity > 0 ? "+" : ""}
                                    {q.velocity}%
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}