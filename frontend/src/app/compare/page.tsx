"use client";

import React, { useState, useEffect } from "react";
import CompareTable from "@/components/compare/CompareTable";

interface ShopOffer {
  retailer_name: string;
  price_bdt: number;
  product_url: string;
  availability: string;
}

interface Product {
  id: string;
  product_title?: string;
  title?: string;
  name?: string;
  image_url?: string;
  processor?: string;
  ram?: string;
  storage?: string;
  display?: string;
  camera?: string;
  battery?: string;
  offers?: ShopOffer[];
  price?: number;
  price_bdt?: number;
  lowest_price_bdt?: number;
}

export default function ComparisonPage() {
  const [product1, setProduct1] = useState<Product | null>(null);
  const [product2, setProduct2] = useState<Product | null>(null);

  const [searchQuery1, setSearchQuery1] = useState("");
  const [searchQuery2, setSearchQuery2] = useState("");

  const [results1, setResults1] = useState<Product[]>([]);
  const [results2, setResults2] = useState<Product[]>([]);

  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [loadingCompare, setLoadingCompare] = useState(false);

  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "https://survey-manned-catacomb.ngrok-free.dev";

  const handleSearch = async (
    query: string,
    setResults: React.Dispatch<React.SetStateAction<Product[]>>,
    setLoading: (v: boolean) => void
  ) => {
    if (!query || query.length < 2) { setResults([]); return; }

    setLoading(true);
    try {
      const response = await fetch(
        `${backendUrl}/api/v1/search?q=${encodeURIComponent(query)}`,
        { headers: { 'ngrok-skip-browser-warning': 'true', 'Accept': 'text/event-stream' } }
      );
      if (!response.ok) throw new Error("API Error");

      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = "";
      const fetched: Product[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith("data: ")) {
            try {
              const raw = JSON.parse(trimmed.slice(6));
              if (raw.product_id) {
                fetched.push({
                  id: raw.product_id,
                  product_title: raw.product_title || raw.title || raw.name,
                  price_bdt: raw.price_bdt || raw.price,
                  image_url: raw.image_url,
                  ...raw
                });
              }
            } catch (_) {}
          }
        }
      }

      const unique = Array.from(new Map(fetched.map(p => [p.id, p])).values());
      setResults(unique.slice(0, 10));
    } catch (e) {
      console.error("Search failed", e);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => handleSearch(searchQuery1, setResults1, setLoading1), 500);
    return () => clearTimeout(t);
  }, [searchQuery1]);

  useEffect(() => {
    const t = setTimeout(() => handleSearch(searchQuery2, setResults2, setLoading2), 500);
    return () => clearTimeout(t);
  }, [searchQuery2]);

  // দুটো product select হলে compare API call
  useEffect(() => {
    if (!product1?.id || !product2?.id) return;

    const fetchCompare = async () => {
      setLoadingCompare(true);
      try {
        const res = await fetch(
          `${backendUrl}/api/v1/compare?m1=${product1.id}&m2=${product2.id}`,
          { headers: { 'ngrok-skip-browser-warning': 'true' } }
        );
        if (!res.ok) return;
        const data = await res.json();

        // specs + offers merge করা — আগের search data হারাবে না
        if (data.product1) setProduct1(prev => ({ ...prev, ...data.product1 }));
        if (data.product2) setProduct2(prev => ({ ...prev, ...data.product2 }));
      } catch (e) {
        console.error("Compare fetch failed", e);
      } finally {
        setLoadingCompare(false);
      }
    };

    fetchCompare();
  }, [product1?.id, product2?.id]);

  const getDisplayName = (p: Product | null) =>
    p?.product_title || p?.title || p?.name || "";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">
          Product Comparison
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Compare detailed specifications and prices side-by-side
        </p>
      </div>

      {/* Search Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">

        {/* Slot 1 */}
        <div className="relative">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Select First Product
          </label>
          <input
            type="text"
            placeholder="Type to search product 1..."
            value={product1 ? getDisplayName(product1) : searchQuery1}
            onChange={(e) => {
              setSearchQuery1(e.target.value);
              setProduct1(null);
              setIsOpen1(true);
            }}
            onFocus={() => setIsOpen1(true)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-teal-500"
          />
          {isOpen1 && !product1 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-60 overflow-y-auto z-20">
              {loading1 ? (
                <p className="p-3 text-xs text-slate-400 text-center animate-pulse">Searching...</p>
              ) : results1.length === 0 ? (
                <p className="p-3 text-xs text-slate-400 text-center">No results found</p>
              ) : (
                results1.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => { setProduct1(p); setSearchQuery1(""); setIsOpen1(false); }}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between items-center"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[75%]">
                      {p.product_title || p.title || p.name || "Unnamed"}
                    </span>
                    {(p.price_bdt || p.price) && (
                      <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                        ৳ {(p.price_bdt || p.price)!.toLocaleString()}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Slot 2 */}
        <div className="relative">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Select Second Product
          </label>
          <input
            type="text"
            placeholder="Type to search product 2..."
            value={product2 ? getDisplayName(product2) : searchQuery2}
            onChange={(e) => {
              setSearchQuery2(e.target.value);
              setProduct2(null);
              setIsOpen2(true);
            }}
            onFocus={() => setIsOpen2(true)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-teal-500"
          />
          {isOpen2 && !product2 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-60 overflow-y-auto z-20">
              {loading2 ? (
                <p className="p-3 text-xs text-slate-400 text-center animate-pulse">Searching...</p>
              ) : results2.length === 0 ? (
                <p className="p-3 text-xs text-slate-400 text-center">No results found</p>
              ) : (
                results2.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => { setProduct2(p); setSearchQuery2(""); setIsOpen2(false); }}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between items-center"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[75%]">
                      {p.product_title || p.title || p.name || "Unnamed"}
                    </span>
                    {(p.price_bdt || p.price) && (
                      <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                        ৳ {(p.price_bdt || p.price)!.toLocaleString()}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Compare Table */}
      {loadingCompare ? (
        <div className="max-w-4xl mx-auto text-center py-12">
          <p className="text-sm font-bold text-teal-600 animate-pulse">Loading comparison data...</p>
        </div>
      ) : product1 || product2 ? (
        <CompareTable product1={product1} product2={product2} />
      ) : (
        <div className="max-w-4xl mx-auto text-center py-12 text-slate-400">
          <p className="text-sm font-medium">Select products above to compare.</p>
        </div>
      )}
    </div>
  );
}