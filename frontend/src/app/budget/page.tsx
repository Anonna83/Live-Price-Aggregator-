"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { api } from "@/lib/api";

interface Phone {
  slug: string;
  name: string;
  brand: string;
  image?: string;
}

interface EnrichedPhone extends Phone {
  lowestPrice: number | null;
  bestUrl: string | null;
  bestRetailer: string | null;
  liveImage: string | null;
  availability: "in_stock" | "out_of_stock" | "unknown";
}

const PRICE_RANGES = [
  { label: "All Budgets",         min: 0,      max: Infinity },
  { label: "Under ৳30,000",       min: 0,      max: 30000    },
  { label: "৳30,000 – ৳50,000",   min: 30000,  max: 50000    },
  { label: "৳50,000 – ৳80,000",   min: 50000,  max: 80000    },
  { label: "৳80,000 – ৳1,20,000", min: 80000,  max: 120000   },
  { label: "Above ৳1,20,000",     min: 120000, max: Infinity },
];

function formatBDT(price: number): string {
  return "৳" + price.toLocaleString("en-BD");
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

export default function BudgetFilterPage() {
  const [allPhones, setAllPhones]         = useState<EnrichedPhone[]>([]);
  const [filtered, setFiltered]           = useState<EnrichedPhone[]>([]);
  const [loading, setLoading]             = useState(true);
  const [priceLoading, setPriceLoading]   = useState(false);

  const [tempMin, setTempMin]             = useState(0);
  const [tempMax, setTempMax]             = useState(9999999);
  const [selectedRange, setSelectedRange] = useState(0);
  const [inStockOnly, setInStockOnly]     = useState(false);
  const [sortBy, setSortBy]               = useState<"price_asc" | "price_desc" | "name">("price_asc");

  // ── Step 1: fetch catalog ──────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { products } = await api.getProducts({});
        const enriched: EnrichedPhone[] = products.map((p) => ({
          slug:         p.slug,
          name:         p.model || p.slug,
          brand:        p.brand,
          image:        p.image_url || undefined,
          lowestPrice:  null,
          bestUrl:      null,
          bestRetailer: null,
          liveImage:    null,
          availability: "unknown",
        }));
        setAllPhones(enriched);
        setFiltered(enriched);
      } catch {
        setAllPhones([]);
        setFiltered([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // ── Step 2: SSE price enrichment — same pattern as search/PriceCard ────────
  useEffect(() => {
    if (allPhones.length === 0) return;
    setPriceLoading(true);

    let completed = 0;

    allPhones.forEach((phone) => {
      const url = api.getSearchStreamingUrl(phone.name);
      const es  = new EventSource(url);

      const collected: {
        price: number;
        url: string;
        retailer: string;
        image: string | null;
        avail: string;
      }[] = [];

      es.onmessage = (event) => {
        try {
          const raw = JSON.parse(event.data);

          // done event — pick best result
          if (raw.event === "done" || raw.type === "done") {
            es.close();

            const inStock = collected.filter((p) => p.avail === "in_stock");
            const best =
              inStock.length > 0
                ? inStock.reduce((a, b) => (a.price < b.price ? a : b))
                : collected.length > 0
                ? collected.reduce((a, b) => (a.price < b.price ? a : b))
                : null;

            // pick image exactly like PriceCard does:
            // use image_url from the SSE result, skip known placeholders
            const rawImage =
              best?.image && !isKnownPlaceholder(best.image)
                ? best.image
                : null;

            setAllPhones((prev) =>
              prev.map((p) =>
                p.slug === phone.slug
                  ? {
                      ...p,
                      lowestPrice:  best?.price   ?? null,
                      bestUrl:      best?.url      ?? null,
                      bestRetailer: best?.retailer ?? null,
                      liveImage:    rawImage,
                      availability:
                        inStock.length > 0
                          ? "in_stock"
                          : collected.length > 0
                          ? "out_of_stock"
                          : "unknown",
                    }
                  : p
              )
            );

            completed++;
            if (completed === allPhones.length) setPriceLoading(false);
            return;
          }

          // progress event — ignore
          if (raw.type === "progress") return;

          // product result event — same fields as PriceCard expects
          if (raw.product_id && raw.product_title) {
            const imageUrl =
              raw.image_url && !isKnownPlaceholder(raw.image_url)
                ? raw.image_url
                : null;

            collected.push({
              price:    raw.price_bdt,
              url:      raw.product_url,
              retailer: raw.retailer_name,
              image:    imageUrl,
              avail:    raw.availability,
            });
          }
        } catch {
          // malformed event, skip
        }
      };

      es.onerror = () => {
        es.close();
        completed++;
        if (completed === allPhones.length) setPriceLoading(false);
      };
    });
  }, [allPhones.length]); // eslint-disable-line

  // ── Filter + sort (client-side) ────────────────────────────────────────────
  useEffect(() => {
    let list = [...allPhones];

    list = list.filter(
      (p) =>
        p.lowestPrice === null ||
        (p.lowestPrice >= tempMin && p.lowestPrice <= tempMax)
    );

    if (inStockOnly) list = list.filter((p) => p.availability === "in_stock");

    if (sortBy === "price_asc")
      list.sort((a, b) => (a.lowestPrice ?? Infinity) - (b.lowestPrice ?? Infinity));
    if (sortBy === "price_desc")
      list.sort((a, b) => (b.lowestPrice ?? 0) - (a.lowestPrice ?? 0));
    if (sortBy === "name")
      list.sort((a, b) => a.name.localeCompare(b.name));

    setFiltered(list);
  }, [allPhones, tempMin, tempMax, inStockOnly, sortBy]);

  function handleRangeSelect(idx: number) {
    setSelectedRange(idx);
    const r = PRICE_RANGES[idx];
    setTempMin(r.min);
    setTempMax(r.max === Infinity ? 9999999 : r.max);
  }

  function clearFilters() {
    setTempMin(0);
    setTempMax(9999999);
    setSelectedRange(0);
    setInStockOnly(false);
    setSortBy("price_asc");
  }

  const hasActiveFilters =
    selectedRange !== 0 || inStockOnly || sortBy !== "price_asc";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-teal-900 dark:text-teal-400">
            Find Your Perfect Phone by Budget
          </h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400 text-sm max-w-2xl mx-auto">
            Set your budget and discover the best phones available right
            now across Bangladeshi stores.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── Sidebar ──────────────────────────────────────────────────────── */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sticky top-24">
              <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5">
                Filter by Budget
              </h2>

              <div className="mb-5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                  Custom Range
                </p>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      ৳
                    </span>
                    <input
                      type="number"
                      value={tempMin}
                      onChange={(e) => {
                        setTempMin(Number(e.target.value));
                        setSelectedRange(-1);
                      }}
                      className="w-full pl-7 pr-2 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <span className="text-slate-400 text-xs">–</span>
                  <div className="flex-1 relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      ৳
                    </span>
                    <input
                      type="number"
                      value={tempMax === 9999999 ? "" : tempMax}
                      placeholder="No limit"
                      onChange={(e) => {
                        setTempMax(
                          e.target.value === "" ? 9999999 : Number(e.target.value)
                        );
                        setSelectedRange(-1);
                      }}
                      className="w-full pl-7 pr-2 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PRICE_RANGES.map((r, i) => (
                    <button
                      key={i}
                      onClick={() => handleRangeSelect(i)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all ${
                        selectedRange === i
                          ? "bg-teal-900 text-white"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    In Stock Only
                  </span>
                  <button
                    onClick={() => setInStockOnly(!inStockOnly)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${
                      inStockOnly ? "bg-teal-900" : "bg-slate-300 dark:bg-slate-600"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
                        inStockOnly ? "translate-x-5" : ""
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Sort By
                  </p>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="name">Name: A–Z</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="w-full py-2 text-sm font-medium text-teal-900 hover:text-teal-700 dark:text-teal-400"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* ── Grid ─────────────────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-5 bg-white dark:bg-slate-800 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-slate-700 dark:text-white">
                    {filtered.length}
                  </span>{" "}
                  products found
                </p>
                {priceLoading && (
                  <p className="text-[11px] text-teal-500 flex items-center gap-1 mt-0.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                    Fetching live prices…
                  </p>
                )}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse p-4"
                  >
                    <div className="h-48 bg-slate-100 dark:bg-slate-700 rounded-xl mb-3" />
                    <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded w-1/2 mb-3" />
                    <div className="h-8 bg-slate-100 dark:bg-slate-700 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 py-16 text-center">
                <h3 className="text-lg font-bold text-slate-700 dark:text-white mb-1">
                  No phones found
                </h3>
                <p className="text-sm text-slate-400">
                  Try adjusting your budget range or filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((phone) => (
                  <PhoneCard key={phone.slug} phone={phone} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── PhoneCard ──────────────────────────────────────────────────────────────────

function PhoneCard({ phone }: { phone: EnrichedPhone }) {
  const placeholderUrl = `https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(
    phone.name
  )}`;

  // use liveImage from SSE exactly like PriceCard uses image_url
  const displayImage =
    phone.liveImage && !isKnownPlaceholder(phone.liveImage)
      ? phone.liveImage
      : placeholderUrl;

  const isAvailable = phone.availability === "in_stock";

  function handleViewDetails() {
    if (phone.bestUrl) {
      api.logClick(phone.slug, phone.bestRetailer ?? "", "popular").catch(() => {});
      window.open(phone.bestUrl, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <div className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow duration-300 flex flex-col">

      {/* Image — same structure as PriceCard */}
      <div className="relative w-full h-44 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center overflow-hidden p-2">
        <img
          src={displayImage}
          alt={phone.name}
          className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.currentTarget.src = placeholderUrl;
          }}
        />
        {phone.availability !== "unknown" && (
          <span
            className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              isAvailable
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400"
            }`}
          >
            {isAvailable ? "In Stock" : "Out of Stock"}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <span className="text-[10px] font-bold text-teal-900 dark:text-teal-400 uppercase tracking-wider">
            {phone.brand}
          </span>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-2 mt-0.5 mb-3 group-hover:text-teal-900 dark:group-hover:text-teal-400 transition-colors">
            {phone.name}
          </h3>

          {/* Price — same style as PriceCard */}
          <div className="flex flex-col mb-1">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Price
            </span>
            {phone.lowestPrice !== null ? (
              <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                {formatBDT(phone.lowestPrice)}
              </span>
            ) : (
              <div className="flex items-center gap-2 h-7">
                <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                <span className="text-[12px] text-slate-400 font-medium">
                  Fetching price…
                </span>
              </div>
            )}
          </div>

          {phone.bestRetailer && (
            <p className="text-[11px] text-slate-400 mb-3">
              Best price at{" "}
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {phone.bestRetailer}
              </span>
            </p>
          )}
        </div>

        {/* Button — same logic as PriceCard Buy Now */}
        <button
          onClick={handleViewDetails}
          disabled={!phone.bestUrl}
          className={`w-full mt-2 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 ${
            phone.bestUrl
              ? "bg-teal-900 hover:bg-teal-700 text-white cursor-pointer"
              : "bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed"
          }`}
        >
          {phone.bestUrl ? (
            <>
              View Details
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
            </>
          ) : (
            "Loading…"
          )}
        </button>
      </div>
    </div>
  );
}