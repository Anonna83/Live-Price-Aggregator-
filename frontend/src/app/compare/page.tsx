"use client";

import React, { useState, useEffect } from "react";
import CompareTable from "@/components/compare/CompareTable"; // টেবিল কম্পোনেন্ট ইমপোর্ট করা হলো

interface Product {
  id: string;
  title: string;
  price: number;
  shopName: string;
  productUrl: string;
  inStock: boolean;
  imageUrl: string; // যুক্ত করা হলো
  processor: string;
  ram: string;
  storage: string;
  display: string;
  camera: string;
  battery: string;
}

// ওল্ড Kaggle ডাটার জন্য আপনার আগের ক্লায়েন্ট-সাইড ব্যাকআপ রিজেক্স ফাংশন
const parseSpecsFromTitle = (title: string) => {
  let processor = "N/A";
  if (/i3|core\s*i3/i.test(title)) processor = "Intel Core i3";
  else if (/i5|core\s*i5/i.test(title)) processor = "Intel Core i5";
  else if (/i7|core\s*i7/i.test(title)) processor = "Intel Core i7";
  else if (/i9|core\s*i9/i.test(title)) processor = "Intel Core i9";
  else if (/ryzen\s*3/i.test(title)) processor = "AMD Ryzen 3";
  else if (/ryzen\s*5/i.test(title)) processor = "AMD Ryzen 5";
  else if (/ryzen\s*7/i.test(title)) processor = "AMD Ryzen 7";
  else if (/ryzen\s*9/i.test(title)) processor = "AMD Ryzen 9";
  else if (/m1|apple\s*m1/i.test(title)) processor = "Apple M1";
  else if (/m2|apple\s*m2/i.test(title)) processor = "Apple M2";
  else if (/m3|apple\s*m3/i.test(title)) processor = "Apple M3";
  else if (/a15|a16|a17|bionic/i.test(title)) processor = "Apple Bionic";
  else if (/snapdragon/i.test(title)) processor = "Snapdragon";
  else if (/mediatek|helio/i.test(title)) processor = "MediaTek";

  let ram = "N/A";
  const ramMatch = title.match(/(\d+GB\s*RAM|\d+GB|\d+MB)/i);
  if (ramMatch) ram = ramMatch[0].replace(/RAM/i, "").trim().toUpperCase();

  let storage = "N/A";
  if (/ssd/i.test(title)) {
    const ssdMatch = title.match(/(\d+GB\s*SSD|\d+TB\s*SSD)/i);
    storage = ssdMatch ? ssdMatch[0].toUpperCase() : "SSD Storage";
  } else if (/hdd/i.test(title)) {
    const hddMatch = title.match(/(\d+GB\s*HDD|\d+TB\s*HDD)/i);
    storage = hddMatch ? hddMatch[0].toUpperCase() : "HDD Storage";
  } else if (/128gb|256gb|512gb|1tb|2tb/i.test(title)) {
    const storageMatch = title.match(/(128GB|256GB|512GB|1TB|2TB)/i);
    if (storageMatch) storage = storageMatch[0].toUpperCase();
  }

  let display = "N/A";
  const displayMatch = title.match(/(\d+\.?\d*["']|\d+\.?\d*\s*inch)/i);
  if (displayMatch) display = displayMatch[0].replace(/"/g, " inch");

  let camera = "N/A";
  if (/48MP|50MP|64MP|108MP|12MP/i.test(title)) camera = "High Resolution Camera";
  else if (/camera/i.test(title)) camera = "Standard Camera";

  let battery = "Standard Battery";
  if (/phone|smartphone/i.test(title)) battery = "All-Day Battery Life";
  else if (/laptop|notebook/i.test(title)) battery = "Integrated Battery";

  return { processor, ram, storage, display, camera, battery };
};

export default function ComparisonPage() {
  const [product1, setProduct1] = useState<Product | null>(null);
  const [product2, setProduct2] = useState<Product | null>(null);

  const [searchQuery1, setSearchQuery1] = useState("");
  const [searchQuery2, setSearchQuery2] = useState("");
  
  const [results1, setResults1] = useState<Product[]>([]);
  const [results2, setResults2] = useState<Product[]>([]);
  
  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);

  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);

  const handleSearch = async (
    query: string, 
    setResults: React.Dispatch<React.SetStateAction<Product[]>>,
    setLoading: (loading: boolean) => void
  ) => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "https://survey-manned-catacomb.ngrok-free.dev";
    const url = `${backendUrl}/api/v1/search?q=${encodeURIComponent(query)}`;

    try {
      const response = await fetch(url, {
        headers: {
          'ngrok-skip-browser-warning': 'true',
          'Accept': 'text/event-stream',
        }
      });

      if (!response.ok) throw new Error("API Error");

      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = "";
      const fetchedProducts: Product[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith("data: ")) {
            const dataStr = trimmed.slice(6);
            try {
              const raw = JSON.parse(dataStr);
              if (raw.product_id && raw.product_title) {
                
                // 🛡️ সেফটি চেক: ব্যাকএন্ড যদি specs অবজেক্ট পাঠায় তবে সেটা নিবে, নাহলে রিজেক্স ফলব্যাকে যাবে
                const specs = raw.specs ? {
                  processor: raw.specs.processor || "N/A",
                  ram: raw.specs.ram || "N/A",
                  storage: raw.specs.storage || "N/A",
                  display: raw.specs.display || "N/A",
                  camera: raw.specs.camera || "N/A",
                  battery: raw.specs.battery || "N/A"
                } : parseSpecsFromTitle(raw.product_title);

                fetchedProducts.push({
                  id: raw.product_id,
                  title: raw.product_title,
                  price: raw.price_bdt,
                  shopName: raw.retailer_name,
                  productUrl: raw.product_url,
                  inStock: raw.availability === "in_stock",
                  // স্ক্র্যাপার থেকে আসা ইমেজ লিংক রিড করা (ফলব্যাকসহ)
                  imageUrl: raw.image_url || raw.image || "https://via.placeholder.com/150",
                  ...specs
                });
              }
            } catch (_) {}
          }
        }
      }
      const uniqueProducts = Array.from(new Map(fetchedProducts.map(p => [p.id, p])).values());
      setResults(uniqueProducts.slice(0, 10));
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(searchQuery1, setResults1, setLoading1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery1]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(searchQuery2, setResults2, setLoading2);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery2]);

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

      {/* প্রোডাক্ট সিলেক্টর সেকশন */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
        {/* Slot 1 Selector */}
        <div className="relative">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Select First Product
          </label>
          <input
            type="text"
            placeholder="Type to search product 1..."
            value={QueryOrTitle(product1, searchQuery1)}
            onChange={(e) => {
              setSearchQuery1(e.target.value);
              setProduct1(null);
              setIsOpen1(true);
            }}
            onFocus={() => setIsOpen1(true)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-teal-500"
          />
          
          {isOpen1 && (QueryOrTitle(product1, searchQuery1).length > 0 || results1.length > 0) && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-60 overflow-y-auto z-20">
              {loading1 ? (
                <p className="p-3 text-xs text-slate-400 text-center animate-pulse">Searching...</p>
              ) : results1.length === 0 ? (
                <p className="p-3 text-xs text-slate-400 text-center">No results found</p>
              ) : (
                results1.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setProduct1(p);
                      setSearchQuery1("");
                      setIsOpen1(false);
                    }}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between items-center"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[70%]">
                      {p.title}
                    </span>
                    <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                      ৳ {p.price.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Slot 2 Selector */}
        <div className="relative">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            Select Second Product
          </label>
          <input
            type="text"
            placeholder="Type to search product 2..."
            value={QueryOrTitle(product2, searchQuery2)}
            onChange={(e) => {
              setSearchQuery2(e.target.value);
              setProduct2(null);
              setIsOpen2(true);
            }}
            onFocus={() => setIsOpen2(true)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-teal-500"
          />

          {isOpen2 && (QueryOrTitle(product2, searchQuery2).length > 0 || results2.length > 0) && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-60 overflow-y-auto z-20">
              {loading2 ? (
                <p className="p-3 text-xs text-slate-400 text-center animate-pulse">Searching...</p>
              ) : results2.length === 0 ? (
                <p className="p-3 text-xs text-slate-400 text-center">No results found</p>
              ) : (
                results2.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setProduct2(p);
                      setSearchQuery2("");
                      setIsOpen2(false);
                    }}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-0 flex justify-between items-center"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[70%]">
                      {p.title}
                    </span>
                    <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                      ৳ {p.price.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* তুলনামূলক টেবিল সেকশন */}
      {product1 || product2 ? (
        <CompareTable product1={product1} product2={product2} />
      ) : (
        <div className="max-w-4xl mx-auto text-center py-12 text-slate-400">
          <p className="text-sm font-medium">Select products from above to view side-by-side comparison table.</p>
        </div>
      )}
    </div>
  );
}

function QueryOrTitle(product: Product | null, query: string) {
  if (product) return product.title;
  return query;
}