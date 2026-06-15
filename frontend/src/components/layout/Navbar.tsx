"use client"; 

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  
  // স্টেট ম্যানেজমেন্ট
  const [isOpen, setIsOpen] = useState(false); // মোবাইল হ্যামবার্গার মেনু
  const [activeDropdown, setActiveDropdown] = useState<"brands" | "budget" | null>(null); // ডেক্সটপ ড্রপডাউন

  // ক্লিক আউটসাইড ডিটেক্ট করার জন্য রেফারেন্স
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ড্রপডাউনের বাইরে ক্লিক করলে মেনু বন্ধ করার লজিক
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLoginClick = () => {
    setIsOpen(false); 
    setActiveDropdown(null);
    router.push("/auth/signin"); 
  };

  const toggleDropdown = (menu: "brands" | "budget") => {
    setActiveDropdown(activeDropdown === menu ? null : menu);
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

  // ডেমো ডেটা
  const brands = ["Apple", "Samsung", "Xiaomi", "Vivo", "Realme", "OnePlus"];
  const budgets = [
    { label: "Under 15K", slug: "under-15k" },
    { label: "15K - 25K", slug: "15k-25k" },
    { label: "25K - 40K", slug: "25k-40k" },
    { label: "Flagship", slug: "flagship" },
  ];

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          
          {/* ⚡ ১. লোগো এরিয়া */}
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

          {/* 🔗 ২. ডেক্সটপ নেভিগেশন লিংকস ও ড্রপডাউন */}
          <div ref={dropdownRef} className="hidden lg:flex items-center gap-2 text-xs sm:text-sm relative">
            <Link href="/" className={getLinkStyle("/")}>Home</Link>
            
            {/* 🏷️ Brands Dropdown */}
            <div className="relative">
              <button 
                onClick={() => toggleDropdown("brands")}
                className={`cursor-pointer font-bold px-3 py-1 transition-colors flex items-center gap-1 focus:outline-hidden ${activeDropdown === "brands" ? "text-teal-600" : "text-slate-600 hover:text-teal-600"}`}
              >
                Brands <span className={`text-[8px] transition-transform duration-200 ${activeDropdown === "brands" ? "rotate-180" : ""}`}>▼</span>
              </button>
              
              {activeDropdown === "brands" && (
                <div className="absolute left-0 mt-2 w-44 bg-white border border-slate-100 rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-100">
                  {brands.map((brand) => (
                    <Link 
                      key={brand} 
                      href={`/brands/${brand.toLowerCase()}`}
                      onClick={() => setActiveDropdown(null)}
                      className="block px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-teal-600 transition-colors"
                    >
                      {brand} Phones
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* 💰 By Budget Dropdown */}
            <div className="relative">
              <button 
                onClick={() => toggleDropdown("budget")}
                className={`cursor-pointer font-bold px-3 py-1 transition-colors flex items-center gap-1 focus:outline-hidden ${activeDropdown === "budget" ? "text-teal-600" : "text-slate-600 hover:text-teal-600"}`}
              >
                By Budget <span className={`text-[8px] transition-transform duration-200 ${activeDropdown === "budget" ? "rotate-180" : ""}`}>▼</span>
              </button>
              
              {activeDropdown === "budget" && (
                <div className="absolute left-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-100">
                  {budgets.map((b) => (
                    <Link 
                      key={b.slug} 
                      href={`/budget/${b.slug}`}
                      onClick={() => setActiveDropdown(null)}
                      className="block px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-teal-600 transition-colors"
                    >
                      {b.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            
            <Link href="/compare" className={getLinkStyle("/compare")}>Compare</Link>
            <Link href="/top-deals" className={getLinkStyle("/top-deals")}>Top Deals</Link>
            <Link href="/upcoming" className={getLinkStyle("/upcoming")}>Upcoming</Link>
          </div>

          {/* 🔍 ৩. ডেক্সটপ সার্চবার এবং লগইন বাটন */}
          <div className="hidden md:flex items-center gap-4 flex-1 max-w-md justify-end">
            <div className="relative w-full max-w-xs">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 text-xs pointer-events-none">
                🔍
              </span>
              <input 
                type="text" 
                placeholder="Search phones..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-100/70 border border-transparent rounded-xl text-xs font-semibold focus:outline-hidden focus:bg-white focus:border-teal-500 transition-all text-slate-800"
              />
            </div>
            
            <button 
              onClick={handleLoginClick}
              className="px-5 py-2 border border-slate-200 hover:border-slate-900 rounded-xl text-xs font-black text-slate-800 transition-all cursor-pointer"
            >
              Login
            </button>
          </div>

          {/* 📱 ৪. মোবাইল মেনু হ্যামবার্গার বাটন */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-slate-900 focus:outline-hidden p-2 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <span className="text-xl font-bold">{isOpen ? "✕" : "☰"}</span>
            </button>
          </div>

        </div>
      </div>

      {/* 📦 ৫. মোবাইল রেসপন্সিভ ড্রয়ার মেনু */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-6 space-y-4 shadow-sm max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="space-y-1 text-sm">
            <Link href="/" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/")}>Home</Link>
            
            {/* মোবাইল ভিউ - Brands Accordion */}
            <div>
              <button 
                onClick={() => toggleDropdown("brands")}
                className="w-full text-left py-2 px-3 rounded-xl text-slate-600 font-bold hover:bg-slate-50 flex justify-between items-center"
              >
                <span>Brands</span>
                <span className={`text-[8px] transition-transform ${activeDropdown === "brands" ? "rotate-180" : ""}`}>▼</span>
              </button>
              {activeDropdown === "brands" && (
                <div className="pl-6 bg-slate-50/50 rounded-xl mt-1 py-1 space-y-1">
                  {brands.map((brand) => (
                    <Link 
                      key={brand} 
                      href={`/brands/${brand.toLowerCase()}`}
                      onClick={() => setIsOpen(false)}
                      className="block py-2 text-xs font-semibold text-slate-500 hover:text-teal-600"
                    >
                      {brand} Phones
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* মোবাইল ভিউ - Budget Accordion */}
            <div>
              <button 
                onClick={() => toggleDropdown("budget")}
                className="w-full text-left py-2 px-3 rounded-xl text-slate-600 font-bold hover:bg-slate-50 flex justify-between items-center"
              >
                <span>By Budget</span>
                <span className={`text-[8px] transition-transform ${activeDropdown === "budget" ? "rotate-180" : ""}`}>▼</span>
              </button>
              {activeDropdown === "budget" && (
                <div className="pl-6 bg-slate-50/50 rounded-xl mt-1 py-1 space-y-1">
                  {budgets.map((b) => (
                    <Link 
                      key={b.slug} 
                      href={`/budget/${b.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="block py-2 text-xs font-semibold text-slate-500 hover:text-teal-600"
                    >
                      {b.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/compare" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/compare")}>Compare</Link>
            <Link href="/top-deals" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/top-deals")}>Top Deals</Link>
            <Link href="/upcoming" onClick={() => setIsOpen(false)} className={getMobileLinkStyle("/upcoming")}>Upcoming</Link>
          </div>

          {/* মোবাইল ভিউ সার্চবার */}
          <div className="relative w-full px-3">
            <span className="absolute inset-y-0 left-6 flex items-center text-slate-400 text-xs pointer-events-none">
              🔍
            </span>
            <input 
              type="text" 
              placeholder="Search phones..." 
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden text-slate-800"
            />
          </div>

          {/* মোবাইল ভিউ লগইন বাটন */}
          <div className="pt-4 px-3 border-t border-slate-100">
            <button 
              onClick={handleLoginClick}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-colors cursor-pointer"
            >
              Login
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}