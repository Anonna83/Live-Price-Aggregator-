"use client";

interface ProgressCounterProps {
  current: number;
  total: number;
  isCompleted: boolean;
}

export default function ProgressCounter({ current, total, isCompleted }: ProgressCounterProps) {
  // প্রোগ্রেসের শতকরা হার হিসাব করা (০ থেকে ১০০ এর মধ্যে)
  const percentage = total > 0 ? Math.min(Math.round((current / total) * 100), 100) : 0;

  return (
    <div className="w-full bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm mb-6 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
            {!isCompleted ? (
              // লাইভ লোডিং ইন্ডিকেটর স্পিনার
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
              </span>
            ) : null}
            {isCompleted ? "Search Completed" : "Scanning Retailers Live..."}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Checking across top tech shops in Bangladesh for real-time prices.
          </p>
        </div>
        <div className="text-right sm:text-right">
          <span className="text-sm font-bold text-teal-900 dark:text-teal-400">
            {current} / {total} Shops Checked
          </span>
        </div>
      </div>

      {/* সলিড টিল গ্রীন প্রোগ্রেস বার */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
        <div
          className="bg-teal-900 dark:bg-teal-400 h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}