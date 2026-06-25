"use client";

import React from "react";
import { ProductResult, api } from "@/lib/api";

interface PriceCardProps {
  product: ProductResult & {
    product_url?: string;
    product_title: string;
    availability?: string;
    retailer_logo?: string;
    retailer_name: string;
    price_bdt: number;
    match_score?: number;
    image_url?: string;
  };
}

function isKnownPlaceholder(url?: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return (
    lower.includes("no-image") ||
    lower.includes("no_image") ||
    lower.includes("placeholder") ||
    lower.includes("default-image") ||
    lower.includes("noimage") ||
    lower.includes("coming-soon") ||
    lower.includes("not-available")
  );
}

export default function PriceCard({ product }: PriceCardProps) {
  const isAvailable = product.availability === "in_stock";
  const hasPrice = typeof product.price_bdt === "number" && product.price_bdt > 0;

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const placeholderUrl = `https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(
    product.product_title
  )}`;
  const displayImage =
    product.image_url && !isKnownPlaceholder(product.image_url)
      ? product.image_url
      : placeholderUrl;

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = placeholderUrl;
  };

  const canBuy = isAvailable && hasPrice && !!product.product_url;

  // Buy Now ট্র্যাকিং – api মেথড কল
  // FIX: product._id এর বদলে product.slug পাঠানো হচ্ছে, কারণ backend
  // log_click() এর slug parameter এ slug-ই আশা করে, internal _id না।
  const handleBuyNowClick = () => {
    if (!product.slug) return;
    api.logBuyNowClick(product.slug, product.retailer_name);
  };

  return (
    <div className="bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group h-full">
      <div>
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

        <div className="relative w-full h-44 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center rounded-xl mb-4 overflow-hidden p-2">
          <img
            src={displayImage}
            alt={product.product_title}
            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
            onError={handleImageError}
          />
        </div>

        <div className="mb-5">
          <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 line-clamp-2 group-hover:text-teal-900 dark:group-hover:text-teal-400 transition-colors duration-150 leading-snug">
            {product.product_title}
          </h3>

          {product.match_score && (
            <span className="text-[10px] text-teal-900 dark:text-teal-400 font-semibold block mt-1 tracking-wide">
              Match: {product.match_score}%
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/60">
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Price
          </span>
          {hasPrice ? (
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              ৳ {formatPrice(product.price_bdt)}
            </span>
          ) : (
            <span className="text-sm font-bold text-slate-400 dark:text-slate-500 italic">
              Price unavailable
            </span>
          )}
        </div>

        <a
          href={canBuy ? product.product_url : "#"}
          target={canBuy ? "_blank" : undefined}
          rel="noopener noreferrer"
          aria-disabled={!canBuy}
          className={`px-5 py-2.5 font-bold text-xs uppercase tracking-wider text-white dark:text-brand-darkBg rounded-xl transition-all shadow-sm flex items-center gap-1 ${
            canBuy
              ? "bg-teal-900 dark:bg-teal-400 hover:bg-teal-700 dark:hover:bg-teal-500 cursor-pointer"
              : "bg-slate-400 dark:bg-slate-700 cursor-not-allowed opacity-60"
          }`}
          onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
            if (!canBuy) {
              e.preventDefault();
              return;
            }
            // ট্র্যাকিং (fire‑and‑forget), তারপর রিডাইরেক্ট চলতে থাকবে
            handleBuyNowClick();
          }}
        >
          {hasPrice ? "Buy Now" : "Check Back Soon"}
          {canBuy && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-3.5 h-3.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
              />
            </svg>
          )}
        </a>
      </div>
    </div>
  );
}
