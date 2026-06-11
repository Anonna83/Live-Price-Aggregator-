import React from "react";

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-[#0F172A] border-t border-slate-200 dark:border-slate-800 py-8 transition-colors duration-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          
          {/* বামদিকের কপিরাইট এবং ডেসক্রিপশন */}
          <div className="text-center md:text-left space-y-1">
            <h4 className="font-black text-slate-900 dark:text-white text-base">
              TechPrice <span className="text-teal-600 dark:text-teal-400">BD</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
              © {new Date().getFullYear()} TechPrice BD. Prices are subject to change. Verified data is fetched daily to ensure accuracy for our Bangladeshi users.
            </p>
          </div>

          {/* ডানদিকের পলিসি লিংকসমূহ */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-bold text-slate-500 dark:text-slate-400">
            <a href="/about" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">About Us</a>
            <a href="/contact" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Contact</a>
            <a href="/price-disclaimer" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Price Disclaimer</a>
            <a href="/privacy-policy" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Privacy Policy</a>
            <a href="/terms-of-service" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Terms of Service</a>
          </div>

        </div>

        {/* সিকিউরিটি ব্যাজ পার্ট */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap justify-center gap-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1">🔒 Secure Data</span>
          <span>•</span>
          <span>⚡ Last Update: 2m ago</span>
        </div>
      </div>
    </footer>
  );
}