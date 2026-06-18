import Link from "next/link";
import SearchBar from "@/components/homepage/SearchBar";
import TrendingChips from "@/components/homepage/TrendingChips";
import PopularPhoneCard from "@/components/homepage/popularphonecard";

async function getPopularPhones() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  try {
    const res = await fetch(`${baseUrl}/api/v1/phones/popular`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error("Error fetching popular phones:", error);
    return [];
  }
}

const SHOPS = [
  "StarTech", "TechLand", "Pickaboo", "Gadget & Gear",
  "PhoneBD", "Apple Gadgets", "GizNext", "Dazzle",
  "RIO", "RMTI", "ShopZ", "Sumash Tech"
];

export default async function HomePage() {
  const popularPhones = await getPopularPhones();

  return (
    <>
      <div className="bg-slate-50 dark:bg-brand-darkBg min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-200">

        <section className="flex flex-col items-center justify-center min-h-[60vh] px-4 pt-12 pb-16">
          <span className="mb-4 px-3 py-1 text-xs font-bold uppercase tracking-widest text-teal-700 bg-teal-50 rounded-full dark:bg-teal-950/40 dark:text-teal-400">
            Price Aggregator v1.0
          </span>

          <div className="max-w-3xl mx-auto text-center mb-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white mb-4 leading-tight">
              Smartest Tech Deals <br />
              <span className="text-teal-600 dark:text-teal-400">
                Across Bangladesh Instantly.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-medium">
              Real-time prices from verified stores across Dhaka and nationwide. <br className="hidden sm:inline" />
              Compare specs, price drops, and find your next device.
            </p>
          </div>

          <div className="w-full max-w-3xl">
            <SearchBar />
            <TrendingChips />
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200/60 dark:border-slate-800/60">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                🔥 Popular Now
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
                Most popular devices highly requested by users
              </p>
            </div>

            <Link
              href="/top-deals"
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline"
            >
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularPhones.length > 0 ? (
              popularPhones.map((phone: any, index: number) => (
                <PopularPhoneCard key={phone.slug || index} phone={phone} />
              ))
            ) : (
              <p className="text-sm text-slate-500 p-4">
                No popular phones available at the moment.
              </p>
            )}
          </div>
        </section>
      </div>
      <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-black text-slate-900 mb-4 text-center">How MobiDeal Works</h1>
          <p className="text-slate-500 text-center text-xs mb-12 max-w-md mx-auto">
            A quick guide on how we compare prices across top retailers in Bangladesh.
          </p>

          {/* ৪টি ধাপের সেকশন */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-20">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
              <span className="bg-teal-50 text-teal-600 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">1</span>
              <h3 className="font-bold text-xs text-slate-800 mb-2">Search a phone</h3>
              <p className="text-[10px] text-slate-500 leading-relaxed">Type any model name. We check all 13 Bangladeshi retailers live.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
              <span className="bg-teal-50 text-teal-600 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">2</span>
              <h3 className="font-bold text-xs text-slate-800 mb-2">Compare prices</h3>
              <p className="text-[10px] text-slate-500 leading-relaxed">Results stream in as stores respond. Sort by price or filter in-stock only.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
              <span className="bg-teal-50 text-teal-600 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">3</span>
              <h3 className="font-bold text-xs text-slate-800 mb-2">Compare models</h3>
              <p className="text-[10px] text-slate-500 leading-relaxed">Put two phones side by side. Share the link with friends.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
              <span className="bg-teal-50 text-teal-600 font-black w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm">4</span>
              <h3 className="font-bold text-xs text-slate-800 mb-2">Buy at the store</h3>
              <p className="text-[10px] text-slate-500 leading-relaxed">Click "Buy Now" and go straight to the retailer's page.</p>
            </div>
          </div>

          {/* শপ চেকিং সেকশন */}
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-black text-sm text-slate-800">Shops we check for you</h2>
              <span className="flex items-center gap-1.5 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> All live
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {SHOPS.map((shop, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-100 py-3 px-4 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> {shop}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
 