import React from "react";
import Link from "next/link";
import Footer from "@/components/layout/Footer";

export default function ResetPasswordPage() {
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
          <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 13.5v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Create New Password</h1>
          <p className="text-xs text-slate-500 mt-1">Choose a strong password to secure your account</p>
        </div>

        {/* ফর্ম */}
        <form className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">New Password</label>
            <input
              type="password"
              placeholder="Min. 8 characters"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
            />
          </div>

          {/* পাসওয়ার্ড স্ট্রেন্থ ইন্ডিকেটর */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1.5">
              <span>PASSWORD STRENGTH</span>
              <span className="text-red-500">WEAK</span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-2">
              <div className="w-1/4 h-full bg-red-500 rounded-full"></div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[10px] font-semibold text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 border border-slate-300 rounded-full"></span> 8+ Characters
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 border border-slate-300 rounded-full"></span> Uppercase
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 border border-slate-300 rounded-full"></span> Number
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 border border-slate-300 rounded-full"></span> Special Char
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm New Password</label>
            <input
              type="password"
              placeholder="Repeat your password"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
            />
          </div>

          <button type="submit" className="w-full py-3.5 bg-teal-900 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm">
            Update Password &rarr;
          </button>
        </form>

        <div className="text-center mt-6">
          <Link href="/auth/signin" className="text-xs font-bold text-slate-600 hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}