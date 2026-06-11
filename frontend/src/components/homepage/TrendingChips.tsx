"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function TrendingChips() {
  const [trending, setTrending] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function fetchTrending() {
      const data = await api.getTrending();
      if (Array.isArray(data)) {
        setTrending(data);
      } else {
        setTrending([]);
      }
    }
    fetchTrending();
  }, []);

  const handleChipClick = (query: string) => {
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  if (!trending || trending.length === 0) return null;

  return (
    <div className="mt-8 flex flex-col items-center max-w-3xl mx-auto px-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
        <span>Trending searches</span>
      </div>
      
      <div className="flex flex-wrap justify-center gap-2">
        {trending.map((item: any, index: number) => {
          // নিরাপদভাবে টেক্সট স্ট্রিং বের করার লজিক
          let text = "";
          if (typeof item === "string") {
            text = item;
          } else if (item?.query) {
            // যদি query প্রপার্টি নিজেই অবজেক্ট হয়, তার ভেতরের স্ট্রিং নেওয়া, অন্যথায় সরাসরি স্ট্রিং
            text = typeof item.query === "object" ? item.query?.query || "" : item.query;
          }
          
          if (!text) return null;

          return (
    <button
      key={index}
      onClick={() => handleChipClick(text)}
      className="px-4 py-1.5 text-sm font-medium rounded-full border border-teal-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-teal-400 dark:hover:border-teal-500 transition-all"
    >
      {text}
    </button>
  );
        })}
      </div>
    </div>
  );
}