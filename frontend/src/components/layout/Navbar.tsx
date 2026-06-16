"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  
  // স্টেট ম্যানেজমেন্ট (শুধুমাত্র মোবাইল হ্যামবার্গার মেনু)
  const [isOpen, setIsOpen] = useState(false);

  const handleSignInClick = () => {
    setIsOpen(false); 
    // আপনার auth ফোল্ডারে সাইন-ইন পেজ থাকলে এখানে পাথ /auth/signin অথবা /auth/sign-in দিন
    router.push("/auth/signin"); 
  };

  // ডাইনামিক লিঙ্ক স্টাইল
  const getLinkStyle = (path: string) => {
    const isActive = pathname === path;
    return isActive
      ? "text-teal-600 bg-teal-50/80 px-3 py-1 rounded-lg font-extrabold transition-all"
      : "text-slate-600 hover:text-teal-600 font-bold transition-colors px-3 py-1";
  };

  const getMobileLinkStyle = (path: string) => {
    const isActive = pathname === path;
    return isActive
      ? "block py-2 px-3 rounded-xl text-teal-600 bg-teal-50 font-extrabold"
      : "block py-2 px-3 rounded-xl text-slate-600 font-bold hover:bg-slate-50 hover:text-teal-600 transition-colors";
  };

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          
          {/* ⚡ ১. লোগো এরিয়া */}
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/" className="flex items-center gap-1.5 font-black text-xl tracking-tight text-slate-900">
              <span className="bg-teal-500 text-white p-1.5 rounded-xl text-xs flex items-center justify-center w-7 h-7 font-bold">
                ⚡
              </span>
              <span>
                MOBI<span className="text-teal-600">DEALS</span>
              </span>
            </Link>
          </div>

          {/* 🔗 ২. ডেক্সটপ নেভিগেশন লিংকস */}
          <div className="hidden lg:flex items-center gap-2 text-xs sm:text-sm relative">
            <Link href="/" className={getLinkStyle("/")}>Home</Link>
            <Link href="/brands" className={getLinkStyle("/brands")}>By Brands</Link>
            <Link href="/budget" className={getLinkStyle("/budget")}>By Budget</Link>
            <Link href="/compare" className={getLinkStyle("/compare")}>Compare</Link>
            <Link href="/top-deals" className={getLinkStyle("/top-deals")}>Top Deals</Link>
          </div>

          {/* 🔍 ३. ডেক্সটপ সার্চবার এবং সাইন ইন বাটন */}
          <div className="hidden md:flex items-center gap-4 flex-1 max-w-md justify-end">
            <form action="/search" method="GET" className="relative w-full max-w-xs">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 text-xs pointer-events-none">
                🔍
              </span>
              <input 
                type="text" 
                name="q"
                placeholder="Search phones..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-100/70 border border-transparent rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:border-teal-500 transition-all text-slate-800"
              />
            </form>
            
            <button 
              onClick={handleSignInClick}
              className="px-5 py-2 border border-slate-200 hover:border-slate-900 rounded-xl text-xs font-black text-slate-800 transition-all cursor-pointer"
            >
              Sign In
            </button>
          </div>

          {/* 📱 ৪. মোবাইল মেনু হ্যামবার্গার বাটন */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-slate-900 focus:outline-none p-2 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <span className="text-xl font-bold">{isOpen ? "✕" : "☰"}</span>
            </button>
          </div>

        </div>
      </div>

      {/* 📦 ৫. মোবাইল রেসপন্সিভ ড্রয়ার মেনু */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-6 space-y-4 shadow-sm max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="space-y-1 text-sm">
            <Link href="/" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/")}>Home</Link>
            <Link href="/brands" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/brands")}>By Brands</Link>
            <Link href="/budget" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/budget")}>By Budget</Link>
            <Link href="/compare" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/compare")}>Compare</Link>
            <Link href="/top-deals" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/top-deals")}>Top Deals</Link>
          </div>

          {/* মোবাইল ভিউ সার্চবার */}
          <form action="/search" method="GET" className="relative w-full px-3">
            <span className="absolute inset-y-0 left-6 flex items-center text-slate-400 text-xs pointer-events-none">
              🔍
            </span>
            <input 
              type="text" 
              name="q"
              placeholder="Search phones..." 
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none text-slate-800"
            />
          </form>

          {/* মোবাইল ভিউ সাইন ইন বাটন */}
          <div className="pt-4 px-3 border-t border-slate-100">
            <button 
              onClick={handleSignInClick}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      )}
    </nav>
  ); 
}