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
      return;
    }

    const fetchSuggestions = async () => {
      setLoading(true);
      setRateLimitError(false);
      try {
        // ✅ Use api client which already includes limit=10 and error handling
        const data = await api.getSearchSuggestions(debouncedQuery);
        setSuggestions(data.suggestions || []);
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

        <button
          type="submit"
          className={`absolute right-2 top-1/2 -translate-y-1/2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition ${
            isNavbar ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
          }`}
        >
          {isNavbar ? "Go" : "Search"}
        </button>
      </div>

      {/* Rate Limit Error Message */}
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
      />
    </form>
  );
}