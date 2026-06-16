"use client";

import React, { useState } from "react";

// Mock data for brands (checkbox list)
const BRANDS_LIST = [
  "Samsung", "Apple", "Xiaomi", "OnePlus", "Realme", 
  "Vivo", "Oppo", "Google", "Nothing", "Motorola", "Infinix"
];

interface Phone {
  _id: string;
  name: string;
  image: string;
  price: number;
  brand: string;
  shopName: string;
  product_url: string;
  retailer_logo?: string;
}

// Mock data for phones/price cards
const MOCK_PHONES: Phone[] = [
  {
    _id: "p-1",
    name: "Samsung Galaxy S24 Ultra 5G (12/256GB)",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=S24+Ultra",
    price: 125000,
    brand: "Samsung",
    shopName: "Gadget & Gear",
    product_url: "https://www.gadgetandgear.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  },
  {
    _id: "p-2",
    name: "Apple iPhone 15 Pro (128GB) - Natural Titanium",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=iPhone+15+Pro",
    price: 118500,
    brand: "Apple",
    shopName: "Apple Gadgets BD",
    product_url: "https://applegadgetsbd.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  },
  {
    _id: "p-3",
    name: "Xiaomi 14 Pro (12/512GB) Black",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=Xiaomi+14+Pro",
    price: 95000,
    brand: "Xiaomi",
    shopName: "Mi Store BD",
    product_url: "https://mistorebd.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  },
  {
    _id: "p-4",
    name: "OnePlus 12 (16/512GB) Flowy Emerald",
    image: "https://placehold.co/300x400/f1f5f9/475569?text=OnePlus+12",
    price: 88000,
    brand: "OnePlus",
    shopName: "Jamuna Electronics",
    product_url: "https://www.jamunagroup.com",
    retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
  }
];

export default function BrandsFilterPage() {
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);

  // Checkbox toggle korar function
  const handleBrandChange = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  // Brand filter hoye phone dekhano hobe
  const filteredPhones = selectedBrands.length === 0
    ? MOCK_PHONES
    : MOCK_PHONES.filter((phone) => selectedBrands.includes(phone.brand));

  return (
    <div className="bg-slate-50 dark:bg-brand-darkBg min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header section */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
            Filter By <span className="text-teal-600 dark:text-teal-400">Brand</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs max-w-sm mx-auto font-medium">
            Select your preferred brands from the left to filter price cards instantly.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Left Side: Checkbox Filter */}
          <div className="w-full md:w-64 bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm h-fit shrink-0">
            <h2 className="font-black text-sm uppercase tracking-wider mb-4 text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Retailer / Brand
            </h2>
            <div className="flex flex-col gap-3">
              {BRANDS_LIST.map((brand) => (
                <label key={brand} className="flex items-center gap-3 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    value={brand}
                    checked={selectedBrands.includes(brand)}
                    onChange={() => handleBrandChange(brand)}
                    className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:ring-offset-slate-900"
                  />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    {brand}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Right Side: Price Cards */}
          <div className="flex-1">
            {filteredPhones.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                  No phones found matching selected brands
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPhones.map((phone) => (
                  <div 
                    key={phone._id} 
                    className="bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between group h-full relative overflow-hidden"
                  >
                    <div>
                      {/* Card Header: Shop/Retailer */}
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2">
                          {phone.retailer_logo && (
                            <img 
                              src={phone.retailer_logo} 
                              alt={phone.shopName} 
                              className="w-5 h-5 object-contain rounded-md"
                            />
                          )}
                          <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 tracking-tight uppercase">
                            {phone.shopName}
                          </span>
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                          In Stock
                        </span>
                      </div>

                      {/* Image Box */}
                      <div className="relative w-full h-40 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center rounded-xl mb-4 overflow-hidden p-2">
                        <img 
                          src={phone.image} 
                          alt={phone.name} 
                          className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300" 
                        />
                      </div>

                      {/* Title */}
                      <div className="mb-4">
                        <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                          {phone.name}
                        </h3>
                        <span className="text-[9px] font-extrabold text-teal-600 dark:text-teal-400 uppercase tracking-wider block mt-1">
                          Brand: {phone.brand}
                        </span>
                      </div>
                    </div>

                    {/* Price and Buy Now Button */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/60">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Price</span>
                        <span className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                          ৳ {phone.price.toLocaleString()}
                        </span>
                      </div>
                      
                      <a 
                        href={phone.product_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 font-bold text-[10px] uppercase tracking-wider text-white dark:text-brand-darkBg rounded-xl transition-all shadow-sm flex items-center gap-1 bg-teal-600 dark:bg-teal-400 hover:bg-teal-700 dark:hover:bg-teal-500"
                      >
                        Buy Now
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}