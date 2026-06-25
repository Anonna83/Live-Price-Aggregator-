"use client";

import React from "react";

interface SearchFiltersProps {
  shops: string[];
  selectedShops: string[];
  setSelectedShops: React.Dispatch<React.SetStateAction<string[]>>;
  priceRange: [number, number];
  setPriceRange: React.Dispatch<React.SetStateAction<[number, number]>>;
  maxPriceLimit: number;
}

export default function SearchFilters({
  shops,
  selectedShops,
  setSelectedShops,
  priceRange,
  setPriceRange,
  maxPriceLimit,
}: SearchFiltersProps) {
  
  // শপ সিলেক্ট/ডিসিলেক্ট হ্যান্ডলার
  const handleShopChange = (shop: string) => {
    if (selectedShops.includes(shop)) {
      setSelectedShops(selectedShops.filter((s) => s !== shop));
    } else {
      setSelectedShops([...selectedShops, shop]);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm sticky top-20 transition-colors duration-200">
      <h3 className="text-base font-black text-slate-900 dark:text-white mb-5 uppercase tracking-wide flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 text-teal-900 dark:text-teal-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 18H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 12h7.5" />
        </svg>
        Filter Deals
      </h3>

      {/* --- প্রাইস ফিল্টার সেকশন --- */}
      <div className="mb-6 pb-6 border-b border-slate-100 dark:border-slate-800/60">
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
          Price Range (BDT)
        </label>
        <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
          <span>{priceRange[0].toLocaleString()} ৳</span>
          <span>{priceRange[1].toLocaleString()} ৳</span>
        </div>
        <input
          type="range"
          min={0}
          max={maxPriceLimit > 0 ? maxPriceLimit : 200000}
          value={priceRange[1]}
          onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
          className="w-full accent-teal-900 dark:accent-teal-400 cursor-pointer bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg appearance-none"
        />
      </div>

      {/* --- শপ ফিল্টার সেকশন --- */}
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
          Filter by Shop
        </label>
        {shops.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Loading shops...</p>
        ) : (
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {shops.map((shop) => (
              <label
                key={shop}
                className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={selectedShops.includes(shop)}
                  onChange={() => handleShopChange(shop)}
                  className="rounded border-slate-300 dark:border-slate-700 text-teal-900 focus:ring-teal-500 dark:bg-slate-800 w-4 h-4 accent-teal-900 dark:accent-teal-400"
                />
                <span className="group-hover:text-teal-900 dark:group-hover:text-teal-400 transition-colors">
                  {shop}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}