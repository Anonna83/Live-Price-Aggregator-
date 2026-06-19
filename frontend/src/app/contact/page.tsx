import React from "react";
import Image from "next/image";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* ব্র্যানস্টেশনস লোগো ও টাইটেল সেকশন */}
        <div className="flex flex-col items-center justify-center mb-12">
          <div className="bg-white px-8 py-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex items-center justify-center">
            <Image
              src="/logos/Brain-station-23-ltd.jpg"
              alt="Branstations Logo"
              width={180}
              height={50}
              className="object-contain"
            />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Contact & Our Team</h1>
          <p className="text-[11px] text-slate-500 max-w-md text-center font-medium">
            Got questions, feedback, or business inquiries? Reach out to our dedicated team of ICT graduates.
          </p>
        </div>

        {/* কন্টাক্ট ইনফরমেশন */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
            <span className="font-extrabold text-slate-400 text-[9px] uppercase tracking-wider block mb-0.5">Email Address</span>
            <span className="font-black text-teal-600 text-sm mb-4">support@mobideal.com</span>

            <span className="font-extrabold text-slate-400 text-[9px] uppercase tracking-wider block mb-0.5">Helpline</span>
            <span className="font-black text-slate-800 text-xs">+880 1234-567890</span>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
            <span className="font-extrabold text-slate-400 text-[9px] uppercase tracking-wider block mb-0.5">Location / Office</span>
            <span className="font-black text-slate-800 text-xs mb-1">Dhaka, Bangladesh 🇧🇩</span>
            <span className="font-semibold text-slate-500 text-[10px]">Powered by Branstations</span>
          </div>
        </div>
      </div>
    </main>
  );
}
