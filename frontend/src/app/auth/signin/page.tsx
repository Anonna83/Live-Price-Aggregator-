"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle your authentication API logic here
    console.log("Signing in with:", email, password);
  };

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col items-center justify-center px-4 py-12 text-slate-900">
      <div className="w-full max-w-md bg-white border border-slate-200 p-8 rounded-2xl shadow-xs">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-3 text-xs font-bold uppercase tracking-widest text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
            Price Aggregator v1.0
          </Link>
          <h2 className="text-2xl font-black tracking-tight text-teal-900">Welcome Back</h2>
          <p className="text-xs text-slate-400 font-semibold mt-1">Sign in to track your favorite tech deals</p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <Link href="/auth/forgot-password" className="text-xs font-bold text-teal-600 hover:underline">
                Forgot?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-teal-900 hover:bg-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-colors mt-2 cursor-pointer"
          >
            Sign In
          </button>
        </form>

        {/* Form Footer */}
        <div className="text-center mt-6 pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-400 font-semibold">
            Don't have an account?{" "}
            <Link href="/auth/signup" className="text-teal-600 font-bold hover:underline">
              Create one
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}