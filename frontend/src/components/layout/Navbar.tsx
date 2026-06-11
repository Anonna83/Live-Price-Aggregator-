"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchBar from "@/components/homepage/SearchBar"; // আপনার পাথ অনুযায়ী অ্যাডজাস্ট করে নিয়েন

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // সাময়িক বা ডেমো হিসেবে ধরে নিচ্ছি ইউজার লগইন করা নেই (isLoggedIn = false)।
  const isLoggedIn = false;

  // Route check korar function
  const isActive = (path: string) => pathname === path;

  // Active style generator
  const getLinkClass = (path: string) => {
    return isActive(path)
      ? "text-teal-600 border-b-2 border-teal-600 pb-1"
      : "text-slate-600 hover:text-teal-600 transition-colors";
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          
          {/* ব্র্যান্ড লোগো */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-xl font-black tracking-tight text-slate-900 flex items-center gap-1">
              TechPrice <span className="text-teal-600">BD</span>
            </Link>
          </div>

          {/* ডেস্কটপ মেনু আইটেমস */}
          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
            <Link href="/laptops" className={getLinkClass("/laptops")}>Laptops</Link>
            <Link href="/phones" className={getLinkClass("/phones")}>Phones</Link>
            <Link href="/components" className={getLinkClass("/components")}>Components</Link>
            <Link href="/offers" className={getLinkClass("/offers")}>Offers</Link>
          </div>

          {/* ১. সার্চবার (ডেস্কটপ ভিউ) - স্লিম ভেরিয়েন্ট */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <SearchBar variant="navbar" placeholder="Search tech prices..." />
          </div>

          {/* ডানপাশের অ্যাকশন বাটন এবং অথেন্টিকেশন */}
          <div className="hidden md:flex items-center gap-3 flex-shrink-0">
            <Link 
              href="/compare" 
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl hover:bg-slate-50 transition-all whitespace-nowrap"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
              </svg>
              Compare
            </Link>

            {/* ডাইনামিক অথেন্টিকেশন বাটন */}
            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <Link href="/dashboard" className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-all border border-slate-200" title="Dashboard">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </Link>
                <button className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all border border-red-100">
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link 
                  href="/auth/signin" 
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-all border border-slate-200"
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth/signup" 
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-all border border-slate-200"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* মোবাইল মেনু হ্যামবার্গার বাটন */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-600 rounded-xl hover:bg-slate-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>

        </div>
      </div>

      {/* মোবাইল ড্রপডাউন মেনু */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-3 font-bold text-sm text-slate-700">
          
          {/* ২. সার্চবার (মোবাইল ভিউ) - স্লিম ভেরিয়েন্ট */}
          <div className="mb-3">
            <SearchBar variant="navbar" placeholder="Search tech prices..." />
          </div>

          <Link href="/laptops" className={`block py-2 ${getLinkClass("/laptops")}`}>Laptops</Link>
          <Link href="/phones" className={`block py-2 ${getLinkClass("/phones")}`}>Phones</Link>
          <Link href="/components" className={`block py-2 ${getLinkClass("/components")}`}>Components</Link>
          <Link href="/offers" className={`block py-2 ${getLinkClass("/offers")}`}>Offers</Link>
          <Link href="/compare" className={`block py-2 ${getLinkClass("/compare")}`}>Compare</Link>
          
          {/* মোবাইল অথেন্টিকেশন লিংক */}
          <div className="border-t border-slate-100 pt-3 mt-2 flex flex-col gap-2">
            {isLoggedIn ? (
              <>
                <Link href="/dashboard" className="block py-2 text-slate-700">My Dashboard</Link>
                <button className="block w-full text-left py-2 text-red-600">Logout</button>
              </>
            ) : (
              <>
                <Link href="/auth/signin" className="block py-2 text-slate-700">Sign In</Link>
                <Link href="/auth/signup" className="block py-2 text-slate-700">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}