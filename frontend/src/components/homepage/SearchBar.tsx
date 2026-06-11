"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "../ui/Input";

interface SearchBarProps {
  variant?: "home" | "navbar";
  placeholder?: string;
}

export default function SearchBar({
  variant = "home",
  placeholder = "Search phone models (e.g., iPhone 17 Pro Max...)"
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const isNavbar = variant === "navbar";

  // পেজ লোড হলে শুধু হোমপেজের সার্চবারে অটো-ফোকাস হবে (নেভবারে নয়)
  useEffect(() => {
    if (!isNavbar && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isNavbar]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const clearSearch = () => {
    setQuery("");
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <form 
      onSubmit={handleSearch} 
      className={`w-full transition-all ${isNavbar ? "max-w-xs md:max-w-sm" : "max-w-2xl mx-auto"}`}
    >
      <div className="relative flex items-center">
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search phone models"
          // যদি আপনার কাস্টম Input এক্সটার্নাল ক্লাস নেয়, তবে নেভবারের জন্য সাইজ ছোট করবে এটি
          className={isNavbar ? "py-1.5 text-sm" : "py-3 text-base"}
          icon={
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24" 
              strokeWidth={2} 
              stroke="currentColor" 
              className={`${isNavbar ? "w-4 h-4" : "w-5 h-5"} text-brand-primary dark:text-brand-lightBlue`}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          }
        />

        {/* ক্লিয়ার বাটন (X) - ভেরিয়েন্ট অনুযায়ী পজিশন ও সাইজ অ্যাডজাস্টেড */}
        {query && (
          <button
            type="button"
            onClick={clearSearch}
            className={`absolute rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-600 dark:hover:text-slate-200 transition-all ${
              isNavbar ? "right-11 p-0.5" : "right-14 p-1"
            }`}
            aria-label="Clear search input"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={isNavbar ? "w-3.5 h-3.5" : "w-4 h-4"}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* সাবমিট/সার্চ বাটন - ভেরিয়েন্ট অনুযায়ী স্লিম বা রেগুলার হবে */}
        <button
          type="submit"
          className={`absolute rounded-full bg-brand-primary dark:bg-brand-lightBlue text-white dark:text-brand-darkBg hover:bg-brand-hover dark:hover:bg-brand-blueHover shadow-sm transition-all ${
            isNavbar ? "right-1 p-1.5 sm:p-2" : "right-2 p-2.5 sm:p-3"
          }`}
          aria-label="Submit search"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            strokeWidth={2.5} 
            stroke="currentColor" 
            className={isNavbar ? "w-3.5 h-3.5" : "w-4 h-4 sm:w-5 h-5"}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>
    </form>
  );
}