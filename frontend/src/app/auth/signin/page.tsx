import React from "react";
import Link from "next/link";
import Footer from "@/components/layout/Footer";

export default function SignInPage() {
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
          {/* আইকন */}
          <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 13.5v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Welcome Back</h1>
          <p className="text-xs text-slate-500 mt-1">Access your TechPrice BD dashboard</p>
        </div>

        {/* ফর্ম ট্যাব */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6 text-xs font-bold text-slate-500">
          <button className="flex-1 py-2.5 bg-white text-slate-800 rounded-lg shadow-sm">USER LOGIN</button>
          <button className="flex-1 py-2.5 text-slate-500 rounded-lg">ADMIN ACCESS</button>
        </div>

        {/* ফর্ম */}
        <form className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative flex items-center">
              <input
                type="email"
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
              />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 absolute left-3 text-slate-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.13 0l-7.5-4.615A2.25 2.25 0 013 6.993V6.75" />
              </svg>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <Link href="/auth/forgot-password" className="text-xs font-bold text-teal-600 hover:underline">Forgot Password?</Link>
            </div>
            <div className="relative flex items-center">
              <input
                type="password"
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-500 text-slate-800 transition-all placeholder-slate-400 bg-white"
              />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 absolute left-3 text-slate-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 13.5v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="remember" className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
            <label htmlFor="remember" className="text-xs font-semibold text-slate-600">Keep me signed in</label>
          </div>

          <button type="submit" className="w-full py-3.5 bg-teal-900 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm">
            Login to TechPrice BD
          </button>
        </form>

        <div className="border-t border-slate-100 my-6"></div>

        <p className="text-xs font-semibold text-center text-slate-500">
          New to the platform? <Link href="/auth/signup" className="text-teal-600 font-bold hover:underline">Create an account</Link>
        </p>
        
        <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-400 mt-6">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m3 11.25h-3.75a2.25 2.25 0 01-2.25-2.25v-3.75a2.25 2.25 0 012.25-2.25H13.5a2.25 2.25 0 012.25 2.25v3.75a2.25 2.25 0 01-2.25 2.25z" />
          </svg>
          SECURE 256-BIT AES ENCRYPTION
        </div>
      </div>

      <Footer />
    </div>
  );
}