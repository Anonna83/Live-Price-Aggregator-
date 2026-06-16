"use client";

import React, { useState } from "react";

interface Deal {
  _id: string;
  name: string;
  image: string;
  originalPrice: number;
  currentPrice: number;
  discountPercentage: number;
  shopName: string;
  slug: string;
  product_url?: string; // রিটেইলার সাইটে যাওয়ার লিংক
  retailer_logo?: string;
}

// 📌 মক ডাটা (API রেডি না হওয়া পর্যন্ত)
const MOCK_DEALS: Deal[] = [
  {
    _id: "mock-1",
    name: "Samsung Galaxy S24 Ultra 5G (12/256GB)",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=S24+Ultra",
    originalPrice: 145000,
    currentPrice: 125000,
    discountPercentage: 14,
    shopName: "Gadget & Gear",
    slug: "samsung-galaxy-s24-ultra",
    product_url: "https://www.gadgetandgear.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  },
  {
    _id: "mock-2",
    name: "Apple iPhone 15 Pro (128GB) - Natural Titanium",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=iPhone+15+Pro",
    originalPrice: 130000,
    currentPrice: 118500,
    discountPercentage: 9,
    shopName: "Apple Gadgets BD",
    slug: "apple-iphone-15-pro",
    product_url: "https://applegadgetsbd.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  },
  {
    _id: "mock-3",
    name: "Xiaomi 14 Pro (12/512GB) Black",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=Xiaomi+14+Pro",
    originalPrice: 110000,
    currentPrice: 95000,
    discountPercentage: 14,
    shopName: "Mi Store Bangladesh",
    slug: "xiaomi-14-pro",
    product_url: "https://mistorebd.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  },
  {
    _id: "mock-4",
    name: "OnePlus 12 (16/512GB) Flowy Emerald",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=OnePlus+12",
    originalPrice: 98000,
    currentPrice: 88000,
    discountPercentage: 10,
    shopName: "Jamuna Electronics",
    slug: "oneplus-12",
    product_url: "https://www.jamunagroup.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  }
];

export default function TopDealsPage() {
  const [deals] = useState<Deal[]>(MOCK_DEALS);

  return (
    <div className="bg-slate-50 dark:bg-brand-darkBg min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* হেডার সেকশন */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
            Exclusive <span className="text-teal-600 dark:text-teal-400">Top Deals</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto font-medium">
            Handpicked smartphone discounts and price drops updated in real-time from top retailers.
          </p>
        </div>

        {deals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400 dark:text-slate-500">
            <svg className="w-16 h-16 mb-4 stroke-current opacity-50" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm font-bold tracking-wider uppercase text-slate-600 dark:text-slate-300">No active deals found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {deals.map((deal) => {
              const placeholderUrl = `https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(deal.name)}`;

              return (
                <div 
                  key={deal._id} 
                  className="bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group h-full relative overflow-hidden"
                >
                  <div>
                    {/* কার্ডের হেডার: শপ নেম ও ডিসকাউন্ট ব্যাজ */}
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        {deal.retailer_logo && (
                          <img 
                            src={deal.retailer_logo} 
                            alt={deal.shopName || "Shop"} 
                            className="w-5 h-5 object-contain rounded-md"
                          />
                        )}
                        <span className="text-xs font-black text-slate-700 dark:text-slate-300 tracking-tight uppercase">
                          {deal.shopName || "Retailer"}
                        </span>
                      </div>
                      
                      {deal.discountPercentage > 0 && (
                        <span className="bg-teal-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-lg z-10 tracking-wider uppercase">
                          -{deal.discountPercentage}%
                        </span>
                      )}
                    </div>

                    {/* ইমেজ বক্স */}
                    <div className="relative w-full h-44 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center rounded-xl mb-4 overflow-hidden p-2">
                      <img 
                        src={deal.image || placeholderUrl} 
                        alt={deal.name} 
                        className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300" 
                      />
                    </div>

                    {/* ইনফরমেশন */}
                    <div className="mb-5">
                      <h2 className="font-bold text-sm text-slate-800 dark:text-slate-100 line-clamp-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-150 leading-snug">
                        {deal.name}
                      </h2>
                    </div>
                  </div>

                  {/* প্রাইস এবং ভিউ ডিল বাটন (Price Card এর Buy Now এর মতো) */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/60">
                    <div className="flex flex-col">
                      {deal.originalPrice > deal.currentPrice && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold line-through">
                          {deal.originalPrice.toLocaleString()}৳
                        </span>
                      )}
                      <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                        {deal.currentPrice.toLocaleString()}৳
                      </span>
                    </div>
                    
                    <a 
                      href={deal.product_url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 font-bold text-xs uppercase tracking-wider text-white dark:text-brand-darkBg rounded-xl transition-all shadow-sm flex items-center gap-1 bg-teal-600 dark:bg-teal-400 hover:bg-teal-700 dark:hover:bg-teal-500 cursor-pointer"
                      onClick={(e) => {
                        if (!deal.product_url) e.preventDefault();
                      }}
                    >
                      View Deal
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}