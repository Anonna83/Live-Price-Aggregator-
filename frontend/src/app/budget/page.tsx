"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { api } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Phone {
  slug: string;
  name: string;
  brand: string;
  image?: string;
  launchPrice?: number;
  specs?: Record<string, string>;
}

interface SearchResult {
  base_model_slug: string;
  product_title: string;
  retailer_name: string;
  price_bdt: number;
  availability: string;
  product_url: string;
  image_url?: string;
  product_id: string;
}

interface EnrichedPhone extends Phone {
  lowestPrice: number | null;
  bestUrl: string | null;
  bestRetailer: string | null;
  liveImage: string | null;
  availability: "in_stock" | "out_of_stock" | "unknown";
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PRICE_RANGES = [
  { label: "All Budgets",         min: 0,      max: Infinity },
  { label: "Under ৳30,000",       min: 0,      max: 30000    },
  { label: "৳30,000 – ৳50,000",   min: 30000,  max: 50000    },
  { label: "৳50,000 – ৳80,000",   min: 50000,  max: 80000    },
  { label: "৳80,000 – ৳1,20,000", min: 80000,  max: 120000   },
  { label: "Above ৳1,20,000",     min: 120000, max: Infinity },
];

const QUICK_PRESETS = [
  { label: "Budget",        max: 30000    },
  { label: "Mid-Range",     max: 70000    },
  { label: "Premium",       max: 130000   },
  { label: "Ultra Premium", max: Infinity },
];

// GSMArena image fallback — slug থেকে URL build করা
function gsmarenaImageUrl(slug: string): string {
  // e.g. "samsung-galaxy-s24" → "samsung-galaxy-s24.jpg"
  return `https://fdn2.gsmarena.com/vv/bigpic/${slug}.jpg`;
}

function formatBDT(price: number): string {
  return "৳" + price.toLocaleString("en-BD");
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function BudgetFilterPage() {
  const [allPhones, setAllPhones]         = useState<EnrichedPhone[]>([]);
  const [filtered, setFiltered]           = useState<EnrichedPhone[]>([]);
  const [loading, setLoading]             = useState(true);
  const [priceLoading, setPriceLoading]   = useState(false);

  const [tempMin, setTempMin]             = useState(0);
  const [tempMax, setTempMax]             = useState(200000);
  const [selectedRange, setSelectedRange] = useState(0);
  const [inStockOnly, setInStockOnly]     = useState(false);
  const [sortBy, setSortBy]               = useState<"price_asc"|"price_desc"|"name">("price_asc");

  // ── Step 1: /api/v1/phones/popular থেকে phone list আনো ──────────────────────
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { products } = await api.getProducts();
const data = products;
        const enriched: EnrichedPhone[] = data.map(p => ({
          ...p,
          name: p.model || p.slug,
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

  // ── Step 2: প্রতিটা phone-এর জন্য SSE search করে price আনো ────────────────
  useEffect(() => {
    if (allPhones.length === 0) return;
    setPriceLoading(true);

    let completed = 0;

    allPhones.forEach((phone) => {
      const url = api.getSearchStreamingUrl(phone.name);
      const es  = new EventSource(url);

      const bestPrices: { price: number; url: string; retailer: string; image: string | null; avail: string }[] = [];

      es.onmessage = (event) => {
        try {
          const d: SearchResult = JSON.parse(event.data);

          if ((d as any).event === "done") {
            es.close();

            // cheapest in-stock result বেছে নাও
            const inStock = bestPrices.filter(p => p.avail === "in_stock");
            const best    = inStock.length > 0
              ? inStock.reduce((a, b) => a.price < b.price ? a : b)
              : bestPrices.length > 0
                ? bestPrices.reduce((a, b) => a.price < b.price ? a : b)
                : null;

            setAllPhones(prev => prev.map(p =>
              p.slug === phone.slug
                ? {
                    ...p,
                    lowestPrice:  best?.price   ?? null,
                    bestUrl:      best?.url      ?? null,
                    bestRetailer: best?.retailer ?? null,
                    liveImage:    best?.image    ?? null,
                    availability: inStock.length > 0 ? "in_stock"
                                : bestPrices.length > 0 ? "out_of_stock"
                                : "unknown",
                  }
                : p
            ));

            completed++;
            if (completed === allPhones.length) setPriceLoading(false);
            return;
          }

          if (d.price_bdt) {
            bestPrices.push({
              price:    d.price_bdt,
              url:      d.product_url,
              retailer: d.retailer_name,
              image:    d.image_url || null,
              avail:    d.availability,
            });
          }
        } catch { /* malformed event */ }
      };

      es.onerror = () => {
        es.close();
        completed++;
        if (completed === allPhones.length) setPriceLoading(false);
      };
    });
  }, [allPhones.length]); // eslint-disable-line

  // ── Filter + sort ────────────────────────────────────────────────────────────
  useEffect(() => {
    let list = [...allPhones];

    // price filter — price না জানা phones সবসময় দেখাও
    list = list.filter(p =>
      p.lowestPrice === null ||
      (p.lowestPrice >= tempMin && p.lowestPrice <= tempMax)
    );

    if (inStockOnly) list = list.filter(p => p.availability === "in_stock");

    if (sortBy === "price_asc")  list.sort((a, b) => (a.lowestPrice ?? Infinity) - (b.lowestPrice ?? Infinity));
    if (sortBy === "price_desc") list.sort((a, b) => (b.lowestPrice ?? 0) - (a.lowestPrice ?? 0));
    if (sortBy === "name")       list.sort((a, b) => a.name.localeCompare(b.name));

    setFiltered(list);
  }, [allPhones, tempMin, tempMax, inStockOnly, sortBy]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  function handlePreset(max: number) {
    setTempMin(0);
    setTempMax(max === Infinity ? 9999999 : max);
    setSelectedRange(-1);
  }

  function handleRangeSelect(idx: number) {
    setSelectedRange(idx);
    const r = PRICE_RANGES[idx];
    setTempMin(r.min);
    setTempMax(r.max === Infinity ? 9999999 : r.max);
  }

  function clearFilters() {
    setTempMin(0);
    setTempMax(200000);
    setSelectedRange(0);
    setInStockOnly(false);
    setSortBy("price_asc");
  }

  const hasActiveFilters = selectedRange !== 0 || inStockOnly || sortBy !== "price_asc";

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-teal-600 dark:text-teal-400">
            Find Your Perfect Phone by Budget
          </h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400 text-sm max-w-2xl mx-auto">
            Set your budget and discover the best phones available right now across Bangladeshi stores.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── Sidebar ────────────────────────────────────────────────────────── */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sticky top-24">
              <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
                <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Filter by Budget
              </h2>

              {/* Quick Presets */}
              <div className="mb-5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Quick Presets</p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_PRESETS.map((p, i) => (
                    <button key={i} onClick={() => handlePreset(p.max)}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                        tempMax === (p.max === Infinity ? 9999999 : p.max) && tempMin === 0
                          ? "bg-teal-600 text-white"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom range */}
              <div className="mb-5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Custom Range</p>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">৳</span>
                    <input type="number" value={tempMin}
                      onChange={e => setTempMin(Number(e.target.value))}
                      className="w-full pl-7 pr-2 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <span className="text-slate-400 text-xs">–</span>
                  <div className="flex-1 relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">৳</span>
                    <input type="number" value={tempMax === 9999999 ? "" : tempMax}
                      placeholder="No limit"
                      onChange={e => setTempMax(e.target.value === "" ? 9999999 : Number(e.target.value))}
                      className="w-full pl-7 pr-2 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                </div>

                {/* Range pills */}
                <div className="flex flex-wrap gap-1.5">
                  {PRICE_RANGES.map((r, i) => (
                    <button key={i} onClick={() => handleRangeSelect(i)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all ${
                        selectedRange === i
                          ? "bg-teal-600 text-white"
                          : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">In Stock Only</span>
                  <button onClick={() => setInStockOnly(!inStockOnly)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${inStockOnly ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-600"}`}>
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${inStockOnly ? "translate-x-5" : ""}`} />
                  </button>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Sort By</p>
                  <select value={sortBy} onChange={e => setSortBy(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-teal-500">
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="name">Name: A–Z</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button onClick={clearFilters}
                    className="w-full py-2 text-sm font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400 transition-colors">
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* ── Product grid ───────────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Topbar */}
            <div className="flex items-center justify-between mb-5 bg-white dark:bg-slate-800 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-slate-700 dark:text-white">{filtered.length}</span> products found
                </p>
                {priceLoading && (
                  <p className="text-[11px] text-teal-500 flex items-center gap-1 mt-0.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                    Fetching live prices…
                  </p>
                )}
              </div>
            </div>

            {/* Loading skeleton */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse p-4">
                    <div className="h-48 bg-slate-100 dark:bg-slate-700 rounded-xl mb-3" />
                    <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded w-1/2 mb-3" />
                    <div className="h-8 bg-slate-100 dark:bg-slate-700 rounded-xl" />
                  </div>
                ))}
              </div>
            )}

            {/* Empty */}
            {!loading && filtered.length === 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 py-16 text-center">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-700 dark:text-white mb-1">No phones found</h3>
                <p className="text-sm text-slate-400">Try adjusting your budget range or filters.</p>
              </div>
            )}

            {/* Cards */}
            {!loading && filtered.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map(phone => (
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

// ─── PhoneCard ────────────────────────────────────────────────────────────────

function PhoneCard({ phone }: { phone: EnrichedPhone }) {
  const [imgSrc, setImgSrc] = useState(
    phone.liveImage || phone.image || gsmarenaImageUrl(phone.slug)
  );

  // live image আসলে update করো
  useEffect(() => {
    if (phone.liveImage) setImgSrc(phone.liveImage);
    else if (phone.image) setImgSrc(phone.image);
  }, [phone.liveImage, phone.image]);

  const stockColor =
    phone.availability === "in_stock"    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"  :
    phone.availability === "out_of_stock" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"         :
                                           "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400";

  const stockLabel =
    phone.availability === "in_stock"    ? "In Stock"      :
    phone.availability === "out_of_stock" ? "Out of Stock"  :
                                           "Checking…";

function handleViewDetails() {
  if (phone.bestUrl) {
    // await সরিয়ে দাও — error হলেও user redirect হবে
    api.logClick(phone.slug, phone.bestRetailer ?? "", "popular").catch(() => {});
    window.open(phone.bestUrl, "_blank", "noopener,noreferrer");
  }
}

  return (
    <div className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow duration-300">

      {/* Image */}
      <div className="relative h-52 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
        <Image
          src={imgSrc}
          alt={phone.name}
          fill
          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={() =>
            setImgSrc(`https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(phone.name)}`)
          }
        />
        <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold ${stockColor}`}>
          {stockLabel}
        </span>
      </div>

      {/* Body */}
      <div className="p-4">
        <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
          {phone.brand}
        </span>
        <h3 className="text-sm font-bold text-slate-800 dark:text-white line-clamp-2 mt-0.5 mb-3">
          {phone.name}
        </h3>

        {/* Price */}
        {phone.lowestPrice !== null ? (
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-xl font-black text-teal-600 dark:text-teal-400">
              {formatBDT(phone.lowestPrice)}
            </span>
            <span className="text-[11px] text-slate-400">BDT</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 mb-1 h-7">
            <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span className="text-[12px] text-slate-400 font-medium">Fetching price…</span>
          </div>
        )}

        {/* Retailer */}
        {phone.bestRetailer && (
          <p className="text-[11px] text-slate-400 mb-3">
            Best price at <span className="font-semibold text-slate-600 dark:text-slate-300">{phone.bestRetailer}</span>
          </p>
        )}

        {/* Button */}
        <button
          onClick={handleViewDetails}
          disabled={!phone.bestUrl}
          className={`w-full mt-2 py-2.5 text-sm font-semibold rounded-xl transition-all ${
            phone.bestUrl
              ? "bg-teal-600 hover:bg-teal-700 text-white"
              : "bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed"
          }`}
        >
          {phone.bestUrl ? "View Details →" : "Loading…"}
        </button>
      </div>
    </div>
  );
}
