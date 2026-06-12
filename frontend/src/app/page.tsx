import Link from "next/link";
import SearchBar from "@/components/homepage/SearchBar";
import TrendingChips from "@/components/homepage/TrendingChips";

export default async function HomePage() {
  let topDeals = [];
  let trendingDeals = [];

  // 🌐 Fetching real-time data for both sections in parallel from the backend API
  try {
    const [topDealsRes, trendingRes] = await Promise.all([
      fetch("http://localhost:3000/api/products/top-deals", { cache: "no-store" }),
      fetch("http://localhost:3000/api/products/trending", { cache: "no-store" })
    ]);

    if (topDealsRes.ok) topDeals = await topDealsRes.json();
    if (trendingRes.ok) trendingDeals = await trendingRes.json();
  } catch (error) {
    console.error("Error fetching homepage data from API:", error);
  }

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 transition-colors duration-200">
      
      {/* 1. Hero Section, SearchBar & Chips */}
      <section className="flex flex-col items-center justify-center min-h-[60vh] px-4 pt-12 pb-16">
        <span className="mb-4 px-3 py-1 text-xs font-bold uppercase tracking-widest text-teal-700 bg-teal-50 rounded-full">
          Price Aggregator v1.0
        </span>

        <div className="max-w-3xl mx-auto text-center mb-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 mb-4 leading-tight">
            Smartest Tech Deals <br />
            <span className="text-teal-600">
              Across Bangladesh Instantly.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto font-medium">
            Real-time prices from verified stores across Dhaka and nationwide. <br className="hidden sm:inline" />
            Compare specs, price drops, and find your next device.
          </p>
        </div>

        <div className="w-full max-w-3xl">
          <SearchBar />
          <TrendingChips />
        </div>
      </section>

      {/* 2. Section: Top Tech Deals (Price Drops) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200/60">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900">⚡ Top Tech Deals (Price Drops)</h2>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">The biggest price reductions tracked on gadgets today</p>
          </div>
          <Link href="/top-deals" className="text-xs font-bold text-teal-600 hover:underline">View all &rarr;</Link>
        </div>

        {topDeals.length === 0 ? (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl">
            <p className="text-slate-400 font-bold text-sm">No price drop deals available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topDeals.map((product: any) => (
              <div 
                key={product.id || product._id} 
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between h-56 hover:shadow-md transition-all relative group"
              >
                <div className="flex justify-between items-center">
                  <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase">
                    {product.category || "Gadget"}
                  </span>
                  <span className="text-[11px] font-black text-red-600 bg-red-50 px-2.5 py-0.5 rounded-lg">
                    📉 ৳{(product.originalPrice - product.currentPrice).toLocaleString()} DROP
                  </span>
                </div>

                <div className="mt-3 flex-1">
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800 group-hover:text-teal-600 transition-colors line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    📍 Lowest price found at <span className="text-slate-600 font-bold">{product.bestShop || "Verified Store"}</span>
                  </p>
                </div>

                <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-auto">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Current Deal</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-black text-slate-900">
                        ৳{product.currentPrice ? product.currentPrice.toLocaleString() : "0"}
                      </span>
                      <span className="text-xs font-semibold text-slate-400 line-through">
                        ৳{product.originalPrice ? product.originalPrice.toLocaleString() : "0"}
                      </span>
                    </div>
                  </div>
                  
                  <Link 
                    href={`/products/${product.id || product._id}`} 
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl transition-colors"
                  >
                    Grab Deal
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Section: Trending Tech Deals (Best Selling Items) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20 border-t border-slate-200/60">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900">🔥 Trending Tech Deals (Best Selling)</h2>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Most popular devices highly requested by users</p>
          </div>
          <Link href="/top-deals" className="text-xs font-bold text-teal-600 hover:underline">View all &rarr;</Link>
        </div>

        {trendingDeals.length === 0 ? (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl">
            <p className="text-slate-400 font-bold text-sm">No trending items found right now.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingDeals.map((product: any) => (
              <div 
                key={product.id || product._id} 
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between h-56 hover:shadow-md transition-all relative group"
              >
                <div className="flex justify-between items-center">
                  <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase">
                    {product.category || "Gadget"}
                  </span>
                  <span className="text-[11px] font-black text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-lg">
                    Hot Item 🔥
                  </span>
                </div>

                <div className="mt-3 flex-1">
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800 group-hover:text-teal-600 transition-colors line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    🔄 Compared across {product.shopCount || 1} stores
                  </p>
                </div>

                <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-auto">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Starting From</span>
                    <span className="text-base font-black text-slate-900">
                      ৳{product.lowestPrice ? product.lowestPrice.toLocaleString() : "0"}
                    </span>
                  </div>
                  
                  <Link 
                    href={`/products/${product.id || product._id}`} 
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl transition-colors"
                  >
                    Compare
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}