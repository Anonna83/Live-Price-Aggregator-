import React from "react";
import Link from "next/link";
import Footer from "@/components/layout/Footer";

export default function ForgotPasswordPage() {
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
          <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.929A19.622 19.622 0 0118.75 20.25m-2.25-3.75a3 3 0 01-3-3m0 0V9a3 3 0 00-3-3h-3m15 0h-3.75m-3.75 0h1.5m-1.5 0v1.5M6.75 7.5h1.5v1.5h-1.5V7.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Reset Password</h1>
          <p className="text-xs text-slate-500 mt-1">Enter your email to receive a password reset link</p>
        </div>

        {/* ফর্ম */}
        <form className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">EMAIL ADDRESS</label>
            <div className="relative flex items-center">
              <input
                type="email"
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
              />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 absolute left-3 text-slate-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.13 0l-7.5-4.615A2.25 2.25 0 013 6.993V6.75" />
              </svg>
            </div>
          </div>

          <button type="submit" className="w-full py-3.5 bg-teal-900 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm">
            Send Reset Link &rarr;
          </button>
        </form>

        <div className="text-center mt-6">
          <Link href="/auth/signin" className="text-xs font-bold text-slate-600 hover:underline inline-flex items-center gap-1">
            &larr; Back to Login
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}