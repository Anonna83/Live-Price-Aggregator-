import Link from "next/link";
import SearchBar from "@/components/homepage/SearchBar";
import TrendingChips from "@/components/homepage/TrendingChips";
import PopularPhoneCard from "@/components/homepage/popularphonecard";
import ChatWidget from "@/components/chatbot/ChatWidget";

async function getPopularPhones() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  try {
    const res = await fetch(`${baseUrl}/api/v1/phones/popular?limit=5`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.slice(0, 5);
  } catch {
    return [];
  }
}

const SHOPS = [
  { name: "StarTech", icon: "⭐", url: "https://startech.com.bd" },
  { name: "TechLand", icon: "💻", url: "https://techlandbd.com" },
  { name: "Pickaboo", icon: "🛍️", url: "https://pickaboo.com" },
  { name: "Gadget & Gear", icon: "📱", url: "https://gadgetandgear.com" },
  { name: "PhoneBD", icon: "📞", url: "https://phonebd.com" },
  { name: "Apple Gadgets", icon: "🍎", url: "https://applegadgetsbd.com" },
  { name: "GizNext", icon: "⚡", url: "https://giznext.com" },
  { name: "Dazzle", icon: "✨", url: "https://dazzle.com.bd" },
  { name: "RIO", icon: "🌊", url: "https://riobd.com" },
  { name: "RMTI", icon: "🏢", url: "https://rmti.com.bd" },
  { name: "ShopZ", icon: "🛒", url: "https://shopz.com.bd" },
  { name: "Sumash Tech", icon: "🔧", url: "https://sumashtech.com" },
  { name: "MobileDokan", icon: "🏷️", url: "https://mobiledokan.com" },
];

export default async function HomePage() {
  const popularPhones = await getPopularPhones();

  return (
    <>
      <div className="bg-gradient-to-b from-white via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 min-h-screen transition-colors duration-200">

        {/* Hero Section */}
        <section className="relative flex flex-col items-center justify-center min-h-[65vh] px-4 pt-16 pb-20 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-teal-200/20 dark:bg-teal-500/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-teal-100/5 to-blue-100/5 dark:from-teal-500/5 dark:to-blue-500/5 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 dark:bg-teal-950/40 border border-teal-200/50 dark:border-teal-800/50 rounded-full mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Real-time Price Aggregator
              </span>
            </div>

            <h1 className="relative text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 leading-[1.1]">
              Smartest Tech Deals
              <span className="block mt-2 bg-gradient-to-r from-teal-700 via-teal-900 to-emerald-700 dark:from-teal-300 dark:via-teal-400 dark:to-emerald-400 bg-clip-text text-transparent dark:drop-shadow-[0_0_30px_rgba(45,212,191,0.15)]">
                Across Bangladesh
              </span>
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-teal-600 to-emerald-800 rounded-full opacity-60 dark:opacity-80"></span>
            </h1>
            
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
              Real-time prices from verified stores across Dhaka and nationwide.
              <span className="block sm:inline"> Compare specs, price drops, and find your next device.</span>
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>13+ Retailers</span>
              </div>
              <div className="w-px h-4 bg-slate-300 dark:bg-slate-600"></div>
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <span>Live Prices</span>
              </div>
              <div className="w-px h-4 bg-slate-300 dark:bg-slate-600"></div>
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Real-time Updates</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-5 border-white/20">
            <SearchBar />
            <div className="mt-4">
              <TrendingChips />
            </div>
          </div>
        </section>

        {/* Popular Phones Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex justify-between items-center mb-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">🔥</span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  Popular Now
                </h2>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                Most popular devices highly requested by users
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {popularPhones.length > 0 ? (
              popularPhones.map((phone: any, index: number) => (
                <PopularPhoneCard key={phone.slug || index} phone={phone} />
              ))
            ) : (
              <div className="col-span-full text-center py-9">
                <p className="text-slate-400 dark:text-slate-500">
                  No popular phones available at the moment.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* How It Works Section */}
      <div className="bg-white dark:bg-slate-900 py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 text-xs font-bold uppercase tracking-widest rounded-full mb-4">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">
              Find Your Perfect Phone in 4 Steps
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
              A quick guide on how we compare prices across top retailers in Bangladesh
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {[
              { step: "1", title: "Search", desc: "Type any model name. We check all 13 Bangladeshi retailers live.", icon: "🔍" },
              { step: "2", title: "Compare", desc: "Results stream in as stores respond. Sort by price or filter in-stock only.", icon: "📊" },
              { step: "3", title: "Analyze", desc: "Put two phones side by side. Share the link with friends.", icon: "📱" },
              { step: "4", title: "Buy", desc: "Click 'Buy Now' and go straight to the retailer's page.", icon: "🛒" }
            ].map((item, idx) => (
              <div key={idx} className="group relative bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-800/30 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-700/50 hover:shadow-xl hover:border-teal-200 dark:hover:border-teal-800/50 transition-all duration-300">
                <div className="flex flex-col items-center text-center">
                  <div className="relative mb-5">
                    <div className="absolute inset-0 bg-teal-500/10 rounded-full blur-xl group-hover:blur-2xl transition-all"></div>
                    <div className="relative w-16 h-16 bg-gradient-to-br from-teal-100 to-teal-50 dark:from-teal-900/30 dark:to-teal-800/20 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-teal-900 dark:text-teal-400 bg-teal-100 dark:bg-teal-900/30 px-2.5 py-0.5 rounded-full">
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-slate-800 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Shop Checking Section with Clickable Retailers */}
          <div className="bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-800/30 p-8 md:p-10 rounded-2xl border border-slate-200/80 dark:border-slate-700/50 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <span>🏪</span> Trusted Retailers
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  We check these stores for the best deals
                </p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/30 rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">All Active</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {SHOPS.map((shop, idx) => (
                <a
                  key={idx}
                  href={shop.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    "group bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 " +
                    (idx === SHOPS.length - 1 ? "md:col-span-2 lg:col-span-4 flex justify-center " : "") +
                    "py-3 px-4 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2 hover:shadow-md hover:-translate-y-0.5 hover:border-teal-300 dark:hover:border-teal-700 transition-all duration-200"
                  }
                >
                  <span className="text-base">{shop.icon}</span>
                  <span>{shop.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <ChatWidget />
    </>
  );
}