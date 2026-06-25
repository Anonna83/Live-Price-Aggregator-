import React from "react";

const SHOPS = [
  "StarTech", "TechLand", "Pickaboo", "Gadget & Gear", 
  "PhoneBD", "Apple Gadgets", "GizNext", "Dazzle", 
  "RIO", "RMTI", "ShopZ", "Sumash Tech", "Source of Product"
];

export default function HowItWorksPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-black text-slate-900 mb-4 text-center">How MobiDeal Works</h1>
        <p className="text-slate-500 text-center text-xs mb-12 max-w-md mx-auto">
          A quick guide on how we compare prices across top retailers in Bangladesh.
        </p>

        {/* ৪টি ধাপের সেকশন */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-20">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
            <span className="bg-teal-50 text-teal-900 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">1</span>
            <h3 className="font-bold text-xs text-slate-800 mb-2">Search a phone</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">Type any model name. We check all 13 Bangladeshi retailers live.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
            <span className="bg-teal-50 text-teal-900 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">2</span>
            <h3 className="font-bold text-xs text-slate-800 mb-2">Compare prices</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">Results stream in as stores respond. Sort by price or filter in-stock only.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
            <span className="bg-teal-50 text-teal-900 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">3</span>
            <h3 className="font-bold text-xs text-slate-800 mb-2">Compare models</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">Put two phones side by side. Share the link with friends.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
            <span className="bg-teal-50 text-teal-900 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">4</span>
            <h3 className="font-bold text-xs text-slate-800 mb-2">Buy at the store</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">Click "Buy Now" and go straight to the retailer's page.</p>
          </div>
        </div>

        {/* শপ চেকিং সেকশন */}
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-black text-sm text-slate-800">Shops we check for you</h2>
            <span className="flex items-center gap-1.5 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> All live
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {SHOPS.map((shop, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-100 py-3 px-4 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> {shop}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}