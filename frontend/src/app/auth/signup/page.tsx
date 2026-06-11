import React from "react";
import Link from "next/link";
import Footer from "@/components/layout/Footer";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between py-8 px-4">
      {/* হেডার লোগো */}
      <div className="text-center">
        <Link href="/" className="text-xl font-black tracking-tight text-slate-900 inline-flex items-center gap-1">
          TechPrice <span className="text-teal-600">BD</span>
        </Link>
        <p className="text-xs text-slate-500 mt-1">Your trusted gateway to tech prices in Bangladesh.</p>
      </div>

      {/* মূল কার্ড */}
      <div className="max-w-md w-full mx-auto mt-8 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-slate-900">Join TechPrice BD</h1>
          <p className="text-xs text-slate-500 mt-1">Create an account to track prices and set alerts.</p>
        </div>

        {/* গুগল সাইন আপ বাটন */}
        <button className="w-full py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-2 hover:bg-slate-50 transition-all mb-4 bg-white">
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 22c2.97 0 5.46-1.03 7.28-2.78l-3.57-2.77c-.99.66-2.26 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 22 12 22z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 2.47 2.18 5.95l3.85 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Sign up with Google
        </button>

        <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">
          <div className="h-[1px] bg-slate-200 flex-1"></div>
          <span>Or continue with email</span>
          <div className="h-[1px] bg-slate-200 flex-1"></div>
        </div>

        {/* ফর্ম */}
        <form className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="terms" className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
            <label htmlFor="terms" className="text-xs font-semibold text-slate-600">
              I agree to the Terms of Service and Privacy Policy.
            </label>
          </div>

          <button type="submit" className="w-full py-3.5 bg-teal-900 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm">
            Create My Account
          </button>
        </form>

        <p className="text-xs font-semibold text-center text-slate-500 mt-6">
          Already have an account? <Link href="/auth/signin" className="text-teal-600 font-bold hover:underline">Log in</Link>
        </p>
      </div>

      <Footer />
    </div>
  );
}