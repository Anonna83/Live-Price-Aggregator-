import Link from "next/link";
import SearchBar from "@/components/homepage/SearchBar";
import TrendingChips from "@/components/homepage/TrendingChips";

export default function HomePage() {
  return (
    <div className="bg-slate-50 min-h-screen transition-colors duration-200">
      
      {/* ১. হিরো সেকশন, সার্চবার ও চিপস */}
      <section className="flex flex-col items-center justify-center min-h-[65vh] px-4 pt-12 pb-16 transition-colors duration-200">
        {/* ছোট সলিড ব্যাজ */}
        <span className="mb-4 px-3 py-1 text-xs font-bold uppercase tracking-widest text-teal-700 bg-teal-50 rounded-full">
          Price Aggregator v1.0
        </span>

        {/* মেইন সলিড হেডলাইন */}
        <div className="max-w-3xl mx-auto text-center mb-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 mb-4 leading-tight">
            Smartest Tech Deals <br />
            <span className="text-teal-600">
              Across Bangladesh Instantly.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto font-medium">
            Real-time prices from 20+ verified stores across Dhaka and nationwide. <br className="hidden sm:inline" />
            Compare specs, history, and find your next device.
          </p>
        </div>

        {/* প্রিমিয়াম সার্চবার ও চিপস */}
        <div className="w-full max-w-3xl">
          <SearchBar />
          <TrendingChips />
        </div>
      </section>

      {/* ২. ক্যাটাগরি ব্রাউজ সেকশন */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200/60 transition-colors duration-200">
        <h2 className="text-xl font-black text-slate-900 mb-6 text-center sm:text-left">Browse by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link href="/laptops" className="bg-white border border-slate-200 p-6 rounded-2xl text-center hover:border-teal-500 transition-all shadow-sm">
            <span className="text-2xl mb-3 block">💻</span>
            <span className="font-bold text-slate-800 text-sm block">Laptops</span>
          </Link>
          <Link href="/phones" className="bg-white border border-slate-200 p-6 rounded-2xl text-center hover:border-teal-500 transition-all shadow-sm">
            <span className="text-2xl mb-3 block">📱</span>
            <span className="font-bold text-slate-800 text-sm block">Phones</span>
          </Link>
          <Link href="/components" className="bg-white border border-slate-200 p-6 rounded-2xl text-center hover:border-teal-500 transition-all shadow-sm">
            <span className="text-2xl mb-3 block">🖥️</span>
            <span className="font-bold text-slate-800 text-sm block">Components</span>
          </Link>
          <Link href="/offers" className="bg-white border border-slate-200 p-6 rounded-2xl text-center hover:border-teal-500 transition-all shadow-sm">
            <span className="text-2xl mb-3 block">🔥</span>
            <span className="font-bold text-slate-800 text-sm block">Mega Offers</span>
          </Link>
        </div>
      </section>

      {/* ۳. প্রোডাক্ট গ্রিড */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20 border-t border-slate-200/60 transition-colors duration-200">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-slate-900">Trending Tech Deals</h2>
          <Link href="/" className="text-xs font-bold text-teal-600 hover:underline">View all &rarr;</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Example empty card 1 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between h-48 animate-pulse">
            <div className="w-16 h-6 bg-slate-100 rounded-md"></div>
            <div className="space-y-2 mt-4">
              <div className="w-3/4 h-4 bg-slate-100 rounded"></div>
              <div className="w-1/2 h-3 bg-slate-100 rounded"></div>
            </div>
            <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-auto">
              <div className="w-20 h-5 bg-slate-100 rounded"></div>
              <div className="w-12 h-3 bg-slate-100 rounded"></div>
            </div>
          </div>

          {/* Example empty card 2 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between h-48 animate-pulse">
            <div className="w-16 h-6 bg-slate-100 rounded-md"></div>
            <div className="space-y-2 mt-4">
              <div className="w-3/4 h-4 bg-slate-100 rounded"></div>
              <div className="w-1/2 h-3 bg-slate-100 rounded"></div>
            </div>
            <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-auto">
              <div className="w-20 h-5 bg-slate-100 rounded"></div>
              <div className="w-12 h-3 bg-slate-100 rounded"></div>
            </div>
          </div>

          {/* Example empty card 3 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between h-48 animate-pulse">
            <div className="w-16 h-6 bg-slate-100 rounded-md"></div>
            <div className="space-y-2 mt-4">
              <div className="w-3/4 h-4 bg-slate-100 rounded"></div>
              <div className="w-1/2 h-3 bg-slate-100 rounded"></div>
            </div>
            <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-auto">
              <div className="w-20 h-5 bg-slate-100 rounded"></div>
              <div className="w-12 h-3 bg-slate-100 rounded"></div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}