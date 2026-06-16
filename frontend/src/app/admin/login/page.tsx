"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit() {
    setLoading(true);
    setError("");
    const success = login(key);
    if (success) {
      router.push("/admin");
    } else {
      setError("Invalid admin key. Access denied.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-[#064e3b] rounded-t-xl px-8 py-6">
          <h1 className="text-white text-2xl font-bold">TechPrice BD</h1>
          <p className="text-emerald-200 text-sm mt-1">Admin Control Panel</p>
          <span className="inline-block mt-3 text-xs bg-emerald-800 text-emerald-100 px-3 py-1 rounded-full">
            Protected — Authorized Access Only
          </span>
        </div>
        <div className="bg-white border border-gray-200 rounded-b-xl px-8 py-8 shadow-sm">
          <h2 className="text-slate-800 text-lg font-semibold mb-6">
            Sign in to Dashboard
          </h2>
          <div className="mb-4">
            <label className="block text-sm text-slate-600 mb-2">
              Admin Key
            </label>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="Enter your admin key"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[#064e3b] hover:bg-emerald-800 text-white text-sm font-medium py-2 rounded-lg transition-colors disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Access Dashboard"}
          </button>
        </div>
      </div>
    </div>
  );
}