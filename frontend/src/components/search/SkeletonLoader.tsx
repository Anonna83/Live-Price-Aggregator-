import React from "react";

export default function SkeletonLoader() {
  // সার্চ পেজে সুন্দর গ্রিড লেআউট দেখানোর জন্য আমরা একসাথে ৬টি মক স্কেলেটন কার্ড রেন্ডার করব
  const skeletonCards = Array(6).fill(0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
      {skeletonCards.map((_, index) => (
        <div
          key={index}
          className="animate-pulse bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between"
        >
          {/* কার্ডের উপরের অংশ: লোগো ও শপ স্ট্যাটাস */}
          <div className="flex justify-between items-center mb-4">
            <div className="h-6 w-20 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
            <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
          </div>

          {/* মাঝখানের অংশ: প্রোডাক্ট টাইটেল ও স্পেসিফিকেশন */}
          <div className="space-y-2.5 mb-6">
            <div className="h-5 w-full bg-slate-200 dark:bg-slate-700 rounded-md"></div>
            <div className="h-5 w-4/5 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
            <div className="h-3.5 w-1/2 bg-slate-200 dark:bg-slate-700 rounded-md mt-4"></div>
          </div>

          {/* নিচের অংশ: প্রাইস এবং সলিড অ্যাকশন বাটন */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
              <div className="h-6 w-24 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
            </div>
            <div className="h-10 w-28 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
          </div>
        </div>
      ))}
    </div>
  );
}