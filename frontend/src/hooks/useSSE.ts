// src/hooks/useSSE.ts
import { useState, useEffect, useCallback } from 'react';
import { api, ProductResult } from '@/lib/api';

export function useSSE() {
  const [results, setResults] = useState<ProductResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const startSearch = useCallback((query: string) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]); // আগের সার্চ রেজাল্ট ক্লিয়ার করে নেওয়া

    // api.ts থেকে ডাইনামিক SSE URL নেওয়া হচ্ছে
    const url = api.getSearchStreamingUrl(query);
    const eventSource = new EventSource(url);

    // স্ট্রিম থেকে নতুন ডেটা (chunk) আসলে এই ফাংশনটি রান করবে
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // ব্যাকএন্ড ডেভেলপারের দেওয়া রুল: শেষে {"event":"done"} আসলে ক্লোজ হবে
        if (data.event === 'done') {
          eventSource.close();
          setLoading(false);
          return;
        }

        // নতুন প্রোডাক্ট অবজেক্টটিকে আগের রেজাল্ট অ্যারেইর সাথে যোগ করা
        setResults((prev) => [...prev, data as ProductResult]);
      } catch (err) {
        console.error("❌ Error parsing SSE chunk:", err);
      }
    };

    // কানেকশনে কোনো এরর হলে
    eventSource.onerror = (err) => {
      console.error("❌ SSE Connection Error:", err);
      setError("লাইভ সার্চ ডাটা পেতে সমস্যা হচ্ছে। দয়া করে আবার চেষ্টা করুন।");
      eventSource.close();
      setLoading(false);
    };

    // কম্পোনেন্ট আনমাউন্ট বা কুয়েরি চেঞ্জ হলে কানেকশন সেফলি ক্লোজ করা
    return () => {
      eventSource.close();
    };
  }, []);

  return { results, loading, error, startSearch };
}