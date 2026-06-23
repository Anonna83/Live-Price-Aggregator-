"use client";

import React, { useState, useEffect, useCallback } from "react";
import CompareTable from "@/components/compare/CompareTable";
import { motion, AnimatePresence } from "framer-motion";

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
  // Specs
  processor?: string;
  ram?: string;
  ram_gb?: number;
  storage?: string;
  storage_options?: string[];
  display?: string;
  camera?: string;
  rear_camera?: string;
  front_camera?: string;
  battery?: string;
  battery_mah?: number;
  os?: string;
  connectivity?: string;
  dimensions?: string;
  weight_grams?: number;
  launch_price_bdt?: number;
  release_year?: number;
  // Offers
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

  const handleSearch = useCallback(async (
    query: string,
    setResults: React.Dispatch<React.SetStateAction<Product[]>>,
    setLoading: (v: boolean) => void
  ) => {
    if (!query || query.length < 2) { setResults([]); return; }

    setLoading(true);
    try {
      const response = await fetch(
        `${backendUrl}/api/v1/search/suggest?q=${encodeURIComponent(query)}&limit=10`,
        { headers: { 'ngrok-skip-browser-warning': 'true' } }
      );
      if (!response.ok) throw new Error("API Error");

      const data = await response.json();
      const fetched: Product[] = (Array.isArray(data) ? data : [])
        .filter((r: any) => r?.slug)
        .map((r: any) => ({
          id: r.slug,
          product_title: `${r.brand || ""} ${r.model || ""}`.trim(),
          image_url: r.image_url,
          // Include other fields if available from suggest? Not all.
        }));

      setResults(fetched.slice(0, 10));
    } catch (e) {
      console.error("Search failed", e);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    const t = setTimeout(() => handleSearch(searchQuery1, setResults1, setLoading1), 500);
    return () => clearTimeout(t);
  }, [searchQuery1, handleSearch]);

  useEffect(() => {
    const t = setTimeout(() => handleSearch(searchQuery2, setResults2, setLoading2), 500);
    return () => clearTimeout(t);
  }, [searchQuery2, handleSearch]);

  useEffect(() => {
    if (!product1?.id || !product2?.id) return;

    const fetchCompare = async () => {
      setLoadingCompare(true);
      try {
        const res = await fetch(
          `${backendUrl}/api/v1/compare?m1=${product1.id}&m2=${product2.id}`,
          { headers: { 'ngrok-skip-browser-warning': 'true' } }
        );
        if (!res.ok) {
          console.error("Compare API failed:", res.status);
          return;
        }
        const data = await res.json();

        // Map API fields to our product structure
        const mapProduct = (apiProduct: any): Product => {
  return {
    id: apiProduct?.slug || apiProduct?.id || '',
    product_title: apiProduct?.model || apiProduct?.product_title || '',
    image_url: apiProduct?.image_url || '',
    processor: apiProduct?.processor || '',
    ram: apiProduct?.ram_gb ? `${apiProduct.ram_gb}GB` : apiProduct?.ram || '',
    storage: Array.isArray(apiProduct?.storage_options) 
      ? apiProduct.storage_options.join(', ') 
      : apiProduct?.storage || '',
    display: apiProduct?.display || '',
    rear_camera: apiProduct?.rear_camera || '',
    front_camera: apiProduct?.front_camera || '',
    camera: apiProduct?.rear_camera 
      ? `Rear: ${apiProduct.rear_camera} | Front: ${apiProduct.front_camera || 'N/A'}` 
      : apiProduct?.camera || '',
    battery: apiProduct?.battery_mah 
      ? `${apiProduct.battery_mah}mAh` 
      : apiProduct?.battery || '',
    os: apiProduct?.os || '',
    connectivity: apiProduct?.connectivity || '',
    dimensions: apiProduct?.dimensions || '',
    weight_grams: apiProduct?.weight_grams || 0,
    launch_price_bdt: apiProduct?.launch_price_bdt || 0,
    release_year: apiProduct?.release_year || 0,
    offers: apiProduct?.offers || [],
    lowest_price_bdt: apiProduct?.lowest_price_bdt || 0,
    price_bdt: apiProduct?.price_bdt || 0,
  };
};

        if (data.product1) setProduct1(prev => ({ ...prev, ...mapProduct(data.product1) }));
        if (data.product2) setProduct2(prev => ({ ...prev, ...mapProduct(data.product2) }));
      } catch (e) {
        console.error("Compare fetch failed", e);
      } finally {
        setLoadingCompare(false);
      }
    };

    fetchCompare();
  }, [product1?.id, product2?.id, backendUrl]);

  const getDisplayName = (p: Product | null) =>
    p?.product_title || p?.title || p?.name || "";

  const clearSelection = (productNumber: 1 | 2) => {
    if (productNumber === 1) {
      setProduct1(null);
      setSearchQuery1("");
    } else {
      setProduct2(null);
      setSearchQuery2("");
    }
  };

  

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-teal-900 to-teal-700 bg-clip-text text-transparent">
            Product Comparison
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Compare detailed specifications and prices side-by-side to make the best decision.
          </p>
        </motion.div>

        {/* Selection Area */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-12"
        >
          {/* Product 1 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Select First Product
              </label>
              {product1 && (
                <button
                  onClick={() => clearSelection(1)}
                  className="text-xs text-red-500 hover:text-red-600 dark:text-red-400"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Type to search..."
                value={product1 ? getDisplayName(product1) : searchQuery1}
                onChange={(e) => {
                  setSearchQuery1(e.target.value);
                  setProduct1(null);
                  setIsOpen1(true);
                }}
                onFocus={() => { if (!product1) setIsOpen1(true); }}
                onBlur={() => setTimeout(() => setIsOpen1(false), 200)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition"
              />
              <AnimatePresence>
                {isOpen1 && !product1 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-60 overflow-y-auto z-20"
                  >
                    {loading1 ? (
                      <p className="p-3 text-xs text-slate-400 text-center animate-pulse">Searching...</p>
                    ) : results1.length === 0 ? (
                      <p className="p-3 text-xs text-slate-400 text-center">No results found</p>
                    ) : (
                      results1.map((p) => (
                        <div
                          key={p.id}
                          onMouseDown={() => { setProduct1(p); setSearchQuery1(""); setIsOpen1(false); }}
                          className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between items-center"
                        >
                          <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[75%]">
                            {p.product_title || "Unnamed"}
                          </span>
                          {p.price_bdt && (
                            <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                              ৳ {p.price_bdt.toLocaleString()}
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {product1 && (
              <div className="mt-3 flex items-center gap-3">
                {product1.image_url && (
                  <img src={product1.image_url} alt={getDisplayName(product1)} className="w-10 h-10 object-contain rounded" />
                )}
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate">
                  {getDisplayName(product1)}
                </span>
              </div>
            )}
          </div>

          {/* Product 2 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Select Second Product
              </label>
              {product2 && (
                <button
                  onClick={() => clearSelection(2)}
                  className="text-xs text-red-500 hover:text-red-600 dark:text-red-400"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Type to search..."
                value={product2 ? getDisplayName(product2) : searchQuery2}
                onChange={(e) => {
                  setSearchQuery2(e.target.value);
                  setProduct2(null);
                  setIsOpen2(true);
                }}
                onFocus={() => { if (!product2) setIsOpen2(true); }}
                onBlur={() => setTimeout(() => setIsOpen2(false), 200)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition"
              />
              <AnimatePresence>
                {isOpen2 && !product2 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-60 overflow-y-auto z-20"
                  >
                    {loading2 ? (
                      <p className="p-3 text-xs text-slate-400 text-center animate-pulse">Searching...</p>
                    ) : results2.length === 0 ? (
                      <p className="p-3 text-xs text-slate-400 text-center">No results found</p>
                    ) : (
                      results2.map((p) => (
                        <div
                          key={p.id}
                          onMouseDown={() => { setProduct2(p); setSearchQuery2(""); setIsOpen2(false); }}
                          className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between items-center"
                        >
                          <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[75%]">
                            {p.product_title || "Unnamed"}
                          </span>
                          {p.price_bdt && (
                            <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                              ৳ {p.price_bdt.toLocaleString()}
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {product2 && (
              <div className="mt-3 flex items-center gap-3">
                {product2.image_url && (
                  <img src={product2.image_url} alt={getDisplayName(product2)} className="w-10 h-10 object-contain rounded" />
                )}
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate">
                  {getDisplayName(product2)}
                </span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Action Buttons */}
        {product1 && product2 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-8"
          >
          
              
            <button
              onClick={() => {
                // Swap products
                const temp = product1;
                setProduct1(product2);
                setProduct2(temp);
              }}
              className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl shadow-md transition flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
              Swap
            </button>
          </motion.div>
        )}

        {/* Compare Table or Empty State */}
        <AnimatePresence mode="wait">
          {loadingCompare ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-5xl mx-auto text-center py-16"
            >
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-500 border-t-transparent"></div>
              <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">Loading comparison data...</p>
            </motion.div>
          ) : product1 && product2 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <CompareTable product1={product1} product2={product2} />
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto text-center py-20 bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm"
            >
              <div className="w-20 h-20 mx-auto bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center text-3xl mb-4">
                🔍
              </div>
              <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">Select two products to compare</h3>
              <p className="text-sm text-slate-400 mt-2 max-w-sm mx-auto">
                Search and choose products from the dropdowns above to see a detailed side-by-side comparison.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}