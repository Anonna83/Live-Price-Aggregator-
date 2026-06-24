import React from "react";
import Link from "next/link";

export default function Header() {
  // এখানে আপনি চাইলে Auth স্টেট (যেমন NextAuth বা Firebase ব্যবহার করে) চেক করতে পারেন
  // সাময়িক বা ডেমো হিসেবে ধরে নিচ্ছি ইউজার লগইন করা নেই (isLoggedIn = false)
  const isLoggedIn = false; 

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* লোগো সেকশন */}
        <Link href="/" className="text-lg font-black tracking-tight text-slate-900 inline-flex items-center gap-1">
          TechPrice <span className="text-teal-900">BD</span>
        </Link>

        {/* নেভিগেশন লিংক */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-slate-600">
          <Link href="/laptops" className="hover:text-teal-900 transition-colors">Laptops</Link>
          <Link href="/phones" className="hover:text-teal-900 transition-colors">Phones</Link>
          <Link href="/components" className="hover:text-teal-900 transition-colors">Components</Link>
          <Link href="/offers" className="hover:text-teal-900 transition-colors">Offers</Link>
        </nav>

        {/* ডানপাশের সেকশন: সার্চ, বাটন ও প্রোফাইল */}
        <div className="flex items-center gap-4">
          {/* সার্চ বার */}
          <form action="/search" className="hidden sm:flex relative items-center">
            <input
              type="text"
              placeholder="Search tech prices..."
              className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-semibold outline-none focus:border-teal-500 w-48 transition-all text-slate-800"
            />
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5 absolute left-3 text-slate-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </form>

          <Link href="/compare" className="text-xs font-bold text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-all">
            Compare
          </Link>

          {/* ডাইনামিক অথেন্টিকেশন বাটন */}
          {isLoggedIn ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </Link>
              <button className="text-xs font-bold text-red-600 hover:underline">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/signin" className="text-xs font-bold text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-all">
                Sign In
              </Link>
              <Link href="/auth/signup" className="text-xs font-bold text-white bg-teal-900 hover:bg-teal-800 px-3 py-1.5 rounded-lg transition-all shadow-sm">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}