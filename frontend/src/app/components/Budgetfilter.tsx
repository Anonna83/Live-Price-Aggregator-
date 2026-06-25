"use client";

import React from "react";

const BUDGET_RANGES = [
  { label: "Under 15K", min: 0, max: 15000 },
  { label: "15K - 25K", min: 15001, max: 25000 },
  { label: "25K - 40K", min: 25001, max: 40000 },
  { label: "Flagship", min: 40001, max: 999999 },
];

interface BudgetFilterProps {
  selectedBudget: string;
  onSelectBudget: (label: string, min: number, max: number) => void;
}

export default function BudgetFilter({ selectedBudget, onSelectBudget }: BudgetFilterProps) {
  return (
    <div className="bg-white dark:bg-brand-darkCard p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm mb-6">
      <h3 className="font-black text-sm text-slate-800 dark:text-white mb-4 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
        Filter By Budget
      </h3>
      
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onSelectBudget("All", 0, 999999)}
          className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
            selectedBudget === "All"
              ? "bg-teal-900 border-teal-900 text-white"
              : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
          }`}
        >
          All
        </button>
        
        {BUDGET_RANGES.map((range) => (
          <button
            key={range.label}
            onClick={() => onSelectBudget(range.label, range.min, range.max)}
            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
              selectedBudget === range.label
                ? "bg-teal-900 border-teal-900 text-white"
                : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
            }`}
          >
            {range.label}
          </button>
        ))}
      </div>
    </div>
  );
}