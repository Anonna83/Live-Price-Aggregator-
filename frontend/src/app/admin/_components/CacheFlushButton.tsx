"use client";

import { useState } from "react";
import { getAdminHeaders } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface CacheFlushButtonProps {
  onFlushComplete?: () => void;
}

export default function CacheFlushButton({ onFlushComplete }: CacheFlushButtonProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  function handleFlush() {
    setLoading(true);
    setMessage(null);
    fetch(`${API_BASE}/api/v1/admin/cache/flush`, {
      method: "POST",
      headers: getAdminHeaders(),
    })
      .then((r) => r.json())
      .then(() => {
        setMessage("Cache flushed successfully.");
        setIsError(false);
        onFlushComplete?.();
      })
      .catch(() => {
        setMessage("Failed to flush cache.");
        setIsError(true);
      })
      .finally(() => setLoading(false));
  }

  return (
    <div className="flex items-center gap-3">
      {message && (
        <span className={`text-xs ${isError ? "text-red-500" : "text-emerald-600"}`}>
          {message}
        </span>
      )}
      <button
        onClick={handleFlush}
        disabled={loading}
        className="flex items-center gap-2 bg-[#064e3b] hover:bg-emerald-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-60"
      >
        <svg
          className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        {loading ? "Flushing..." : "Flush Cache"}
      </button>
    </div>
  );
}