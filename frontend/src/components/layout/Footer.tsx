import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#0b0f19] text-slate-400 border-t border-slate-800/60 py-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* টপ সেকশন: লোগো, ডেসক্রিপশন ও কুইক লিংক */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-slate-800/60">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-1.5 font-black text-lg tracking-tight text-white mb-1.5">
              <span className="bg-teal-500 text-slate-900 p-1 rounded-lg text-[10px] flex items-center justify-center w-5 h-5 font-extrabold">
                ⚡
              </span>
              <span>
                MOBI<span className="text-teal-400">DEALS</span>
              </span>
            </Link>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Bangladesh's smartest phone price comparison. No ads, no bias — just the best price. Made in Bangladesh ❲🇧🇩❳
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-bold">
            <Link href="/about" className="hover:text-teal-400 transition-colors">About Us</Link>
            <Link href="/how-it-works" className="hover:text-teal-400 transition-colors">How it works</Link>
            <Link href="/price-disclaimer" className="hover:text-teal-400 transition-colors">Disclaimer</Link>
            <Link href="/privacy-policy" className="hover:text-teal-400 transition-colors">Privacy Policy</Link>
            <Link href="/contact" className="hover:text-teal-400 transition-colors">Contact</Link>
          </div>
        </div>

        {/* বটম সেকশন: কপিরাইট, সিকিউরিটি ও আপডেট স্ট্যাটাস */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 text-[10px]">
          <div className="text-slate-500 font-medium text-center sm:text-left">
            © {new Date().getFullYear()} MobiDeal. Prices are subject to change. Verified data is fetched daily to ensure accuracy.
          </div>

          <div className="flex items-center gap-4 bg-slate-900/40 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="flex items-center gap-1.5 font-bold text-amber-500/90 tracking-wide uppercase">
              <span className="text-xs">🔒</span> SECURE DATA
            </span>
            <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
            <span className="flex items-center gap-1.5 font-bold text-orange-400/90 tracking-wide uppercase">
              <span className="text-xs">⚡</span> LAST UPDATE: 2M AGO
            </span>
          </div>
        </div>
        
      </div>
    </footer>
  );
}