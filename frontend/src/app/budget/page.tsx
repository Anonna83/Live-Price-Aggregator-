"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";

// ডেমো বা মক প্রোডাক্ট লিস্ট (আপনার প্রজেক্ট অনুযায়ী ডাটা বসিয়ে নিবেন)
const ALL_PRODUCTS = [
  { id: 1, name: "Samsung Galaxy A15", price: 18999, shop: "StarTech", image: "https://placehold.co/200x200" },
  { id: 2, name: "Redmi Note 13", price: 22999, shop: "TechLand", image: "https://placehold.co/200x200" },
  { id: 3, name: "Realme 12", price: 26999, shop: "Pickaboo", image: "https://placehold.co/200x200" },
  { id: 4, name: "iPhone 15 Pro", price: 125000, shop: "Apple Gadgets", image: "https://placehold.co/200x200" },
  { id: 5, name: "Vivo Y28", price: 20999, shop: "Gadget & Gear", image: "https://placehold.co/200x200" },
  { id: 6, name: "OnePlus 12R", price: 65000, shop: "StarTech", image: "https://placehold.co/200x200" },
];

const BUDGET_RANGES = [
  { label: "Under 15K", min: 0, max: 15000 },
  { label: "15K - 25K", min: 15001, max: 25000 },
  { label: "25K - 40K", min: 25001, max: 40000 },
  { label: "Flagship", min: 40001, max: 999999 },
];

export default function BudgetPage() {
  const [selectedRange, setSelectedRange] = useState("All");
  const [filteredProducts, setFilteredProducts] = useState(ALL_PRODUCTS);

  const handleFilter = (label: string, min: number, max: number) => {
    setSelectedRange(label);
    if (label === "All") {
      setFilteredProducts(ALL_PRODUCTS);
    } else {
      const filtered = ALL_PRODUCTS.filter(p => p.price >= min && p.price <= max);
      setFilteredProducts(filtered);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2 text-center">Phones By Budget</h1>
        <p className="text-xs text-slate-500 text-center mb-8 font-medium max-w-md mx-auto">
          Browse and compare phones easily based on your preferred price range.
        </p>

        {/* বাজেট ফিল্টার পিলস (Horizontal Tabs) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-10 flex flex-wrap gap-2 justify-center">
          <button
            onClick={() => handleFilter("All", 0, 999999)}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl border transition-all ${
              selectedRange === "All"
                ? "bg-teal-600 border-teal-600 text-white shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            All Budget
          </button>
          {BUDGET_RANGES.map((range) => (
            <button
              key={range.label}
              onClick={() => handleFilter(range.label, range.min, range.max)}
              className={`px-5 py-2.5 text-xs font-bold rounded-xl border transition-all ${
                selectedRange === range.label
                  ? "bg-teal-600 border-teal-600 text-white shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* প্রোডাক্ট গ্রিড */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-full h-40 relative mb-4 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center border border-slate-100">
                    <Image 
                      src={product.image} 
                      alt={product.name} 
                      width={120} 
                      height={120} 
                      className="object-contain"
                    />
                  </div>
                  <h3 className="font-bold text-sm text-slate-800 mb-1">{product.name}</h3>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-3">{product.shop}</span>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="font-black text-base text-teal-600">৳{product.price.toLocaleString()}</span>
                  <Link href={`/phone/${product.id}`} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-black transition-colors">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-2xl mb-2 block">🔍</span>
            <p className="font-bold text-sm text-slate-600">No phones found in this budget range.</p>
          </div>
        )}

      </div>
    </div>
  );
}