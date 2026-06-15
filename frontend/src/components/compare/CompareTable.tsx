"use client";

import React from "react";
import Link from "next/link";

interface ShopOffer {
  retailer_name: string;
  price_bdt: number;
  product_url: string;
  availability: string;
}

interface Product {
  id: string;
  title?: string;
  product_title?: string;
  name?: string;
  image_url?: string; // প্রোডাক্টের ইমেজের জন্য ফিল্ড
  
  // একক শপের জন্য ব্যাকআপ ফিল্ডস
  price?: number;
  price_bdt?: number;
  shopName?: string;
  retailer_name?: string;
  productUrl?: string;
  product_url?: string;
  inStock?: boolean;
  availability?: string;

  // টেকনিক্যাল স্পেসিফিকেশনস
  processor?: string;
  ram?: string;
  memory?: string;
  storage?: string;
  display?: string;
  camera?: string;
  battery?: string;
  
  offers?: ShopOffer[];
}

interface CompareTableProps {
  product1: Product | null;
  product2: Product | null;
}

export default function CompareTable({ product1, product2 }: CompareTableProps) {
  
  // ১. ডাইনামিক নাম ডিটেকশন হেল্পার (undefined এরর প্রোটেকশন)
  const getTitle = (p: Product | null) => {
    if (!p) return "-";
    return p.product_title || p.title || p.name || "Unknown Product";
  };

  // ২. শপ অফার প্রসেসিং হেল্পার (Price Ascending Sort: ছোট থেকে বড় দাম)
  const getSortedOffers = (p: Product | null): ShopOffer[] => {
    if (!p) return [];
    
    let rawOffers: any[] = [];
    
    // এপিআই-এর সম্ভাব্য বিভিন্ন অ্যারে নাম চেক করা হচ্ছে
    if (p.offers && Array.isArray(p.offers)) rawOffers = p.offers;
    else if ((p as any).shops && Array.isArray((p as any).shops)) rawOffers = (p as any).shops;
    else if ((p as any).retailers && Array.isArray((p as any).retailers)) rawOffers = (p as any).retailers;
    
    if (rawOffers.length > 0) {
      return [...rawOffers]
        .map((offer) => ({
          retailer_name: offer.retailer_name || offer.shopName || offer.name || "Unknown Shop",
          price_bdt: Number(offer.price_bdt || offer.price || 0),
          product_url: offer.product_url || offer.productUrl || "#",
          availability: offer.availability || (offer.inStock ? "in_stock" : "out_of_stock")
        }))
        // দাম অনুযায়ী ছোট থেকে বড় (Ascending Sort) সাজানো হচ্ছে
        .sort((a, b) => a.price_bdt - b.price_bdt);
    }
    
    // ব্যাকআপ ফলব্যাক: যদি এপিআই ভুলবশত সিঙ্গেল অবজেক্ট পাঠায়
    const singlePrice = p.price_bdt ?? p.price;
    const singleShop = p.retailer_name || p.shopName;
    if (singlePrice && singleShop) {
      return [{
        retailer_name: singleShop,
        price_bdt: Number(singlePrice),
        product_url: p.product_url || p.productUrl || "#",
        availability: p.availability || (p.inStock ? "in_stock" : "out_of_stock")
      }];
    }
    
    return [];
  };

  // ৩. স্পেক্স ফিল্টারিং হেল্পার (N/A বা ফাকা থাকলে সুন্দর ড্যাশ দেখাবে)
  const getSpec = (value: string | undefined) => {
    if (!value || value.trim() === "" || value.toLowerCase() === "n/a") return "-";
    return value;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 flex flex-col gap-8">
      
      {/* ----------------- শর্ত ১: MANDATORY IMAGE PLACEHOLDER ----------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* প্রোডাক্ট ১ এর ইমেজ কার্ড */}
        <div className="bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[320px] text-center shadow-2xs">
          {product1 ? (
            <div className="w-full flex flex-col items-center gap-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-200/50 dark:bg-slate-800 px-3 py-1 rounded-full">
                Product 01
              </span>
              <div className="w-48 h-48 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700/80 flex items-center justify-center p-4 shadow-2xs overflow-hidden">
                <img 
                  src={product1.image_url || `https://placehold.co/300x300/f1f5f9/475569?text=${encodeURIComponent(getTitle(product1))}`} 
                  alt={getTitle(product1)} 
                  className="max-w-full max-h-full object-contain rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/300x300/f1f5f9/475569?text=${encodeURIComponent(getTitle(product1))}`;
                  }}
                />
              </div>
              <h3 className="text-base font-black text-slate-800 dark:text-slate-200 line-clamp-2 max-w-sm">
                {getTitle(product1)}
              </h3>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <div className="w-20 h-20 bg-slate-200/60 dark:bg-slate-800 rounded-full flex items-center justify-center text-xl font-bold">1</div>
              <span className="font-extrabold text-xs uppercase tracking-wider">Select First Product</span>
            </div>
          )}
        </div>

        {/* প্রোডাক্ট ২ এর ইমেজ কার্ড */}
        <div className="bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[320px] text-center shadow-2xs">
          {product2 ? (
            <div className="w-full flex flex-col items-center gap-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-200/50 dark:bg-slate-800 px-3 py-1 rounded-full">
                Product 02
              </span>
              <div className="w-48 h-48 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700/80 flex items-center justify-center p-4 shadow-2xs overflow-hidden">
                <img 
                  src={product2.image_url || `https://placehold.co/300x300/f1f5f9/475569?text=${encodeURIComponent(getTitle(product2))}`} 
                  alt={getTitle(product2)} 
                  className="max-w-full max-h-full object-contain rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/300x300/f1f5f9/475569?text=${encodeURIComponent(getTitle(product2))}`;
                  }}
                />
              </div>
              <h3 className="text-base font-black text-slate-800 dark:text-slate-200 line-clamp-2 max-w-sm">
                {getTitle(product2)}
              </h3>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <div className="w-20 h-20 bg-slate-200/60 dark:bg-slate-800 rounded-full flex items-center justify-center text-xl font-bold">2</div>
              <span className="font-extrabold text-xs uppercase tracking-wider">Select Second Product</span>
            </div>
          )}
        </div>
      </div>

      {/* ----------------- শর্ত ২ ও ৩: শপ লিস্ট টেবিল (Ascending Sort + Buy Now) ----------------- */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
            🛒 Available Shop Offers & Pricing
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed min-w-[600px]">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400 font-extrabold text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                <th className="p-4 w-1/4 border-r border-slate-200 dark:border-slate-700">Retailers</th>
                <th className="p-4 w-3/8 border-r border-slate-200 dark:border-slate-700 text-center text-slate-800 dark:text-white normal-case font-black text-sm">
                  {product1 ? getTitle(product1) : "Product 1 Offers"}
                </th>
                <th className="p-4 w-3/8 text-center text-slate-800 dark:text-white normal-case font-black text-sm">
                  {product2 ? getTitle(product2) : "Product 2 Offers"}
                </th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm font-semibold">
              <tr>
                <td className="p-4 font-black text-slate-600 dark:text-slate-400 align-top border-r border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/5">
                  Offers List <br />
                  <span className="text-[10px] font-normal text-emerald-600 dark:text-emerald-400 block mt-1 normal-case">
                    ↑ Sorted from lowest price
                  </span>
                </td>
                
                {/* Product 1 শপগুলোর ডাইনামিক ও সর্টেড লিস্ট */}
                <td className="p-3 align-top border-r border-slate-100 dark:border-slate-800">
                  {product1 && getSortedOffers(product1).length > 0 ? (
                    <div className="flex flex-col gap-2.5">
                      {getSortedOffers(product1).map((offer, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/50 shadow-2xs hover:border-teal-500/30 transition-all">
                          <div className="flex flex-col min-w-0 flex-1 pr-2">
                            <span className="text-xs uppercase font-black text-slate-700 dark:text-slate-300 truncate">
                              {offer.retailer_name}
                            </span>
                            <span className={`text-[10px] font-bold ${offer.availability === "in_stock" || offer.availability === "Available" ? "text-emerald-500" : "text-rose-500"}`}>
                              {offer.availability === "in_stock" || offer.availability === "Available" ? "● In Stock" : "● Out of Stock"}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-sm font-black text-teal-600 dark:text-teal-400">
                              ৳{(offer.price_bdt ?? 0).toLocaleString()}
                            </span>
                            <Link href={offer.product_url} target="_blank" className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black rounded-lg transition-colors shadow-2xs">
                              Buy Now
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500 font-bold">- No Shop Offers Found -</div>
                  )}
                </td>

                {/* Product 2 শপগুলোর ডাইনামিক ও সর্টেড লিস্ট */}
                <td className="p-3 align-top">
                  {product2 && getSortedOffers(product2).length > 0 ? (
                    <div className="flex flex-col gap-2.5">
                      {getSortedOffers(product2).map((offer, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/50 shadow-2xs hover:border-teal-500/30 transition-all">
                          <div className="flex flex-col min-w-0 flex-1 pr-2">
                            <span className="text-xs uppercase font-black text-slate-700 dark:text-slate-300 truncate">
                              {offer.retailer_name}
                            </span>
                            <span className={`text-[10px] font-bold ${offer.availability === "in_stock" || offer.availability === "Available" ? "text-emerald-500" : "text-rose-500"}`}>
                              {offer.availability === "in_stock" || offer.availability === "Available" ? "● In Stock" : "● Out of Stock"}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-sm font-black text-teal-600 dark:text-teal-400">
                              ৳{(offer.price_bdt ?? 0).toLocaleString()}
                            </span>
                            <Link href={offer.product_url} target="_blank" className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black rounded-lg transition-colors shadow-2xs">
                              Buy Now
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500 font-bold">- No Shop Offers Found -</div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ----------------- শর্ত ৪: SIDE-BY-SIDE SPECIFICATION TABLE ----------------- */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
            ⚙️ Technical Specifications
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed min-w-[600px]">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400 font-extrabold text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                <th className="p-4 w-1/4 border-r border-slate-200 dark:border-slate-700">Specifications</th>
                <th className="p-4 w-3/8 border-r border-slate-200 dark:border-slate-700 text-center font-black text-slate-700 dark:text-slate-300">
                  {product1 ? getTitle(product1) : "-"}
                </th>
                <th className="p-4 w-3/8 text-center font-black text-slate-700 dark:text-slate-300">
                  {product2 ? getTitle(product2) : "-"}
                </th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-extrabold border-r border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/5">Processor</td>
                <td className="p-4 text-center border-r border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">{getSpec(product1?.processor)}</td>
                <td className="p-4 text-center text-slate-800 dark:text-slate-200">{getSpec(product2?.processor)}</td>
              </tr>

              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-extrabold border-r border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/5">Memory (RAM)</td>
                <td className="p-4 text-center border-r border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">{getSpec(product1?.ram || product1?.memory)}</td>
                <td className="p-4 text-center text-slate-800 dark:text-slate-200">{getSpec(product2?.ram || product2?.memory)}</td>
              </tr>

              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-extrabold border-r border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/5">Internal Storage</td>
                <td className="p-4 text-center border-r border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">{getSpec(product1?.storage)}</td>
                <td className="p-4 text-center text-slate-800 dark:text-slate-200">{getSpec(product2?.storage)}</td>
              </tr>

              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-extrabold border-r border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/5">Display Size</td>
                <td className="p-4 text-center border-r border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">{getSpec(product1?.display)}</td>
                <td className="p-4 text-center text-slate-800 dark:text-slate-200">{getSpec(product2?.display)}</td>
              </tr>

              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-extrabold border-r border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/5">Camera</td>
                <td className="p-4 text-center border-r border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">{getSpec(product1?.camera)}</td>
                <td className="p-4 text-center text-slate-800 dark:text-slate-200">{getSpec(product2?.camera)}</td>
              </tr>

              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-extrabold border-r border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/5">Battery & OS</td>
                <td className="p-4 text-center border-r border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">{getSpec(product1?.battery)}</td>
                <td className="p-4 text-center text-slate-800 dark:text-slate-200">{getSpec(product2?.battery)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}