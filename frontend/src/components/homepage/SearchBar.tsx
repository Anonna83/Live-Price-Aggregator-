"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "../ui/Input";
import SearchSuggestions from "@/components/homepage/SearchSuggest";
import { useDebounce } from "@/components/common/UseDebounce"; // 
import { api } from "@/lib/api"; // 
import type { Suggestion } from "@/lib/api";

interface SearchBarProps {
  variant?: "home" | "navbar";
  placeholder?: string;
}

export default function SearchBar({
  variant = "home",
  placeholder = "Search phone models (e.g., iPhone 17 Pro Max...)"
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [rateLimitError, setRateLimitError] = useState(false); 
  const [hasCorrection, setHasCorrection] = useState(false);
  const [normalizedQuery, setNormalizedQuery] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLFormElement>(null);

  const isNavbar = variant === "navbar";
  const debouncedQuery = useDebounce(query, 300);

  // Auto-focus on home page
  useEffect(() => {
    if (!isNavbar && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isNavbar]);

  // Fetch suggestions when debouncedQuery changes
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      setRateLimitError(false);
      setHasCorrection(false);
      setNormalizedQuery("");
      return;
    }

    const fetchSuggestions = async () => {
      setLoading(true);
      setRateLimitError(false);
      try {
        // ✅ Use api client which already includes limit=10 and error handling
        const data = await api.getSearchSuggestions(debouncedQuery);
        setSuggestions(data.suggestions || []);
        setHasCorrection(data.has_correction || false);
        setNormalizedQuery(data.normalized_query || "");
        setShowDropdown(true);
      } catch (error: any) {
        console.error("Suggestion error:", error);
        // ✅ Handle rate limit (429) from api client
        if (error?.status === 429 || error?.message?.includes("429")) {
          setRateLimitError(true);
          setSuggestions([]);
          setShowDropdown(false);
        } else {
          setSuggestions([]);
        }
        setHasCorrection(false);
        setNormalizedQuery("");
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setShowDropdown(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowDropdown(false);
    router.push(`/search?q=${encodeURIComponent(suggestion)}`);
  };

  const clearSearch = () => {
    setQuery("");
    setSuggestions([]);
    setShowDropdown(false);
    setRateLimitError(false);
    setHasCorrection(false);
    setNormalizedQuery("");
    if (inputRef.current) inputRef.current.focus();
  };

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
return (
  <form
    ref={containerRef}
    onSubmit={handleSearch}
    className={`relative w-full transition-all ${isNavbar ? "max-w-xs md:max-w-sm" : "max-w-2xl mx-auto"}`}
  >
    <div className="relative flex items-center">
      {/* ইনপুট ফিল্ড – আরও ভালো ফোকাস ইফেক্ট */}
      <Input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          if (e.target.value.length < 2) {
            setShowDropdown(false);
            setRateLimitError(false);
          }
        }}
        onFocus={() => {
          if (suggestions.length > 0) setShowDropdown(true);
        }}
        aria-label="Search phone models"
        className={`
          w-full 
          ${isNavbar ? "py-1.5 pr-10 pl-9 text-sm" : "py-3 pr-14 pl-11 text-base"} 
          border-slate-200 dark:border-slate-700 
          focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 
          rounded-xl 
          bg-white dark:bg-slate-900 
          text-slate-800 dark:text-white 
          placeholder:text-slate-400 dark:placeholder:text-slate-500
          transition-all duration-200
        `}
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className={`${isNavbar ? "w-4 h-4" : "w-5 h-5"} text-slate-400 dark:text-slate-500`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        }
      />

      {/* ক্লিয়ার বাটন – আগের মতোই, পজিশন অ্যাডজাস্টেড */}
      {query && (
        <button
          type="button"
          onClick={clearSearch}
          className={`absolute rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-200 transition-all ${
            isNavbar ? "right-11 p-0.5" : "right-14 p-1"
          }`}
          aria-label="Clear search input"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={isNavbar ? "w-3.5 h-3.5" : "w-4 h-4"}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      {/* সার্চ বাটন – প্রফেশনাল লুক, শ্যাডো ও হোভার ইফেক্ট */}
      <button
        type="submit"
        className={`absolute right-2 top-1/2 -translate-y-1/2 text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300 font-bold transition-colors duration-200 ${
    isNavbar ? "text-xs" : "text-sm"
        }`}
      >
        {isNavbar ? "Go" : "Search"}
      </button>
    </div>

    {/* Rate Limit Error Message – আগের মতোই */}
    {rateLimitError && (
      <div className="absolute left-0 right-0 mt-2 p-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl text-xs text-amber-700 dark:text-amber-400">
        Too many search requests. Please wait a moment.
      </div>
    )}

      {/* Suggestions Dropdown */}
      <SearchSuggestions
        suggestions={suggestions}
        loading={loading}
        isOpen={showDropdown && !rateLimitError}
        onSuggestionClick={handleSuggestionClick}
        variant={variant}
        hasCorrection={hasCorrection}
        normalizedQuery={normalizedQuery}
      />
    </form>
  );
}