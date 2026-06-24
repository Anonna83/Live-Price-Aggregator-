"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api"; 
import Image from "next/image";

// Local ProductResult type
interface ProductResult {
  product_id: string;
  product_title: string;
  price_bdt: number;
  retailer_name: string;
  retailer_logo?: string;
  product_url?: string;
  availability: string;
  match_score?: number;
  scraped_at?: string;
  _id: string;
  slug: string;
  brand?: string;
  model: string;
  image_url?: string;
}

interface Suggestion {
  text: string;
  type: 'correction' | 'related' | 'product';
}

import ProgressCounter from "@/components/search/ProgressCounter";
import PriceCard from "@/components/search/PriceCard";
import SkeletonLoader from "@/components/search/SkeletonLoader";

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  const [products, setProducts] = useState<ProductResult[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentShopsChecked, setCurrentShopsChecked] = useState<number>(0);
  const [totalShops, setTotalShops] = useState<number>(13);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);

  useEffect(() => {
    if (!query) return;

    setProducts([]);
    setLoading(true);
    setCurrentShopsChecked(0);
    setIsCompleted(false);
    setError(null);
    setSuggestions([]);

    const controller = new AbortController();

    async function connectStream() {
      const baseUrl = API_BASE_URL || "http://localhost:8000";
      const url = `${baseUrl}/api/v1/search?q=${encodeURIComponent(query)}`;
      
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            'Accept': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });

        if (!response.ok) {
          throw new Error(`Server responded with status: ${response.status}`);
        }
        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error("Readable stream is not supported or empty.");
        }

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            if (trimmedLine.startsWith("data: ")) {
              const dataStr = trimmedLine.slice(6);
              try {
                const rawData = JSON.parse(dataStr);

                // ── "done" event ──
                if (rawData.event === "done" || rawData.type === "done") {
                  setIsCompleted(true);
                  setLoading(false);
                  setTotalShops((prevTotal) => {
                    setCurrentShopsChecked(prevTotal);
                    return prevTotal;
                  });
                  return;
                }

                // ── progress update ──
                if (rawData.type === "progress") {
                  setCurrentShopsChecked(rawData.currentChecked);
                  if (rawData.totalShops) setTotalShops(rawData.totalShops);
                } 
                
                // ── suggestion / correction ──
                else if (rawData.type === "suggestion" || rawData.suggestions) {
                  const suggs = rawData.suggestions || rawData.data || [];
                  setSuggestions(suggs);
                }
                
                // ── product result ──
                else if (rawData.product_id && rawData.product_title) {
                  const mappedProduct: ProductResult = {
                    _id: rawData._id || rawData.product_id,
                    slug: rawData.slug ||
                      rawData.product_title
                        .toString()
                        .toLowerCase()
                        .replace(/\s+/g, "-")
                        .replace(/[^a-z0-9-]/g, ""),
                    product_id: rawData.product_id,
                    product_title: rawData.product_title,
                    price_bdt: rawData.price_bdt,
                    retailer_name: rawData.retailer_name,
                    retailer_logo: rawData.retailer_logo || "",
                    product_url: rawData.product_url,
                    availability: rawData.availability,
                    match_score: rawData.match_score || 0,
                    scraped_at: rawData.scraped_at || "",
                    model: "",
                    image_url: rawData.image_url || ""
                  };

                  setLoading(false);
                  setProducts((prevProducts) => {
                    if (prevProducts.some((p) => p.product_id === mappedProduct.product_id)) {
                      return prevProducts;
                    }
                    return [...prevProducts, mappedProduct];
                  });
                }
              } catch (parseError) {
                // ignore
              }
            }
          }
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error("Stream reading error:", err);
          setError("Failed to connect to the scraping server. Please ensure the backend is running and CORS is allowed.");
          setIsCompleted(false);
        }
        setLoading(false);
      }
    }

    connectStream();

    return () => {
      controller.abort();
    };
  }, [query]);

  const handleSuggestionClick = (suggestionText: string) => {
    router.push(`/search?q=${encodeURIComponent(suggestionText)}`);
  };

  const filteredProducts = products
    .filter((p) => (inStockOnly ? p.availability === "in_stock" : true))
    .sort((a, b) => {
      const aStock = a.availability === "in_stock";
      const bStock = b.availability === "in_stock";
      
      if (aStock !== bStock) {
        return aStock ? -1 : 1;
      }
      return sortOrder === "asc" ? a.price_bdt - b.price_bdt : b.price_bdt - a.price_bdt;
    });

  // ── Decide when to show loading ──
  const showLoading = loading || (!isCompleted && products.length === 0);
  const showNoResults = !showLoading && isCompleted && products.length === 0 && !error;
  const showResults = !showLoading && products.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
      {/* Header */}
      <div className="mb-8 text-center sm:text-left">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
          Search Results For
        </p>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          “<span className="text-teal-600 dark:text-teal-400">{query}</span>”
        </h2>
        {isCompleted && !error && products.length > 0 && (
          <p className="text-xs text-slate-400 mt-1">
            Found {products.length} matching deals in real-time.
          </p>
        )}
      </div>

      {/* Progress Counter */}
      {query && !error && (
        <ProgressCounter
          current={currentShopsChecked}
          total={totalShops}
          isCompleted={isCompleted}
        />
      )}

      {/* Error */}
      {error && (
        <div className="max-w-xl mx-auto my-6 p-5 border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/50 rounded-2xl text-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10 text-red-500 mx-auto mb-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <h3 className="text-base font-bold text-red-800 dark:text-red-400">Connection Error</h3>
          <p className="text-xs text-red-600 dark:text-red-300/80 mt-1">{error}</p>
        </div>
      )}

      {/* ── "Did you mean" suggestions ── */}
      {!showLoading && suggestions.length > 0 && (
        <div className="max-w-xl mx-auto mb-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Did you mean:{" "}
            {suggestions.filter(s => s.type === 'correction').map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(s.text)}
                className="font-bold text-teal-600 dark:text-teal-400 hover:underline mx-1"
              >
                {s.text}
              </button>
            ))}
            {suggestions.filter(s => s.type !== 'correction').length > 0 && (
              <span className="text-slate-400 text-xs ml-2">
                (or try: {suggestions.filter(s => s.type !== 'correction').map(s => s.text).join(', ')})
              </span>
            )}
          </p>
        </div>
      )}

      {/* ── Loading state ── */}
      {showLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-teal-500 border-t-transparent"></div>
          <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">
            Searching for deals...
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Checking {totalShops} shops across Bangladesh
          </p>
        </div>
      )}

      {/* ── Filter bar (only when products exist) ── */}
      {!showLoading && products.length > 0 && !error && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 mb-6">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Sort By Price:</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
              className="text-sm border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none"
            >
              <option value="asc">Low to High</option>
              <option value="desc">High to Low</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="inStock"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            <label htmlFor="inStock" className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Show In Stock Only
            </label>
          </div>
        </div>
      )}

      {/* ── No Results ── */}
      {showNoResults && (
        <div className="text-center py-16 bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm max-w-xl mx-auto mt-6">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-slate-400 mx-auto mb-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
          </svg>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">No Deals Found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 px-6 mt-1">
            We couldn't find anything matching your exact query right now. Try searching with alternative keywords!
          </p>
        </div>
      )}

      {/* ── Results Grid ── */}
      {!showLoading && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <PriceCard key={product.product_id} product={{ ...product, brand: product.brand || "" }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader />
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}