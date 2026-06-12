"use client";

import React from "react";
import { ProductResult } from "@/lib/api";

interface PriceCardProps {
  product: ProductResult & { product_url?: string };
}

export default function PriceCard({ product }: PriceCardProps) {
  const isAvailable = product.availability === "in_stock";

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // ব্যাকঅ্যান্ড ইমেজ সর্ট করার আগ পর্যন্ত ডাইনামিক প্লেসহোল্ডার URL
  const placeholderUrl = `https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(product.product_title)}`;

  return (
    <div className="bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group h-full">
      
      <div>
        {/* ১. কার্ডের হেডার: শপের লোগো, নাম এবং স্টক স্ট্যাটাস */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            {product.retailer_logo && (
              <img 
                src={product.retailer_logo} 
                alt={product.retailer_name} 
                className="w-5 h-5 object-contain rounded-md"
              />
            )}
            <span className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight uppercase">
              {product.retailer_name}
            </span>
          </div>
          
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
              isAvailable
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400"
            }`}
          >
            {isAvailable ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* ২. নতুন সংযোজন: প্লেসহোল্ডার ইমেজ বক্স */}
        <div className="relative w-full h-44 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center rounded-xl mb-4 overflow-hidden p-2">
          <img 
            src={placeholderUrl} 
            alt={product.product_title} 
            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* ৩. প্রোডাক্ট টাইটেল ও ম্যাচ স্কোর */}
        <div className="mb-5">
          <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 line-clamp-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-150 leading-snug">
            {product.product_title}
          </h3>
          
          {product.match_score && (
            <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold block mt-1 tracking-wide">
              Match: {product.match_score}%
            </span>
          )}
        </div>
      </div>

      {/* ৪. প্রাইস এবং সলিড অ্যাকশন বাটন */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/60">
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Price
          </span>
          <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            ৳ {formatPrice(product.price_bdt)}
          </span>
        </div>

        <a
          href={product.product_url || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className={`px-5 py-2.5 font-bold text-xs uppercase tracking-wider text-white dark:text-brand-darkBg rounded-xl transition-all shadow-sm flex items-center gap-1 ${
            isAvailable
              ? "bg-teal-600 dark:bg-teal-400 hover:bg-teal-700 dark:hover:bg-teal-500 cursor-pointer"
              : "bg-slate-400 dark:bg-slate-700 cursor-not-allowed line-through opacity-60"
          }`}
          onClick={(e) => {
            if (!isAvailable || !product.product_url) {
              e.preventDefault();
            }
          }}
        >
          Buy Now
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </a>
      </div>
    </div>
  );
}