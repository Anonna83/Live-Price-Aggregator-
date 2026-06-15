import Link from "next/link";
import SearchBar from "@/components/homepage/SearchBar";
import TrendingChips from "@/components/homepage/TrendingChips";

// 📌 সাময়িক মক ডাটা (API রেডি না হওয়া পর্যন্ত)
const MOCK_TRENDING_DEALS = [
  {
    count: 245,
    product: {
      name: "Samsung Galaxy S24 Ultra 5G (12/256GB)",
      price: 125000,
      productUrl: "https://www.gadgetandgear.com",
      slug: "samsung-galaxy-s24-ultra",
      retailer: "Gadget & Gear",
      retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
    }
  },
  {
    count: 180,
    product: {
      name: "Apple iPhone 15 Pro (128GB) - Natural Titanium",
      price: 118500,
      productUrl: "https://applegadgetsbd.com",
      slug: "apple-iphone-15-pro",
      retailer: "Apple Gadgets BD",
      retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
    }
  },
  {
    count: 142,
    product: {
      name: "Xiaomi 14 Pro (12/512GB) Black",
      price: 95000,
      productUrl: "https://mistorebd.com",
      slug: "xiaomi-14-pro",
      retailer: "Mi Store BD",
      retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
    }
  },
  {
    count: 95,
    product: {
      name: "OnePlus 12 (16/512GB) Flowy Emerald",
      price: 88000,
      productUrl: "https://www.jamunagroup.com",
      slug: "oneplus-12",
      retailer: "Jamuna Electronics",
      retailer_logo: "https://placehold.co/40x40/e2e8f0/334155"
    }
  }
];

// শপ লিস্ট ডাটা
const SHOPS = [
  "StarTech", "TechLand", "Pickaboo", "Gadget & Gear",
  "PhoneBD", "Apple Gadgets", "GizNext", "Dazzle",
  "RIO", "RMTI", "ShopZ", "Sumash Tech"
];

export default async function HomePage() {
  let trendingDeals: any[] = MOCK_TRENDING_DEALS;

  return (
    <div className="bg-slate-50 dark:bg-brand-darkBg min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* ১. Hero Section, SearchBar & Chips */}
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

      {/* ২. Section: Trending Tech Deals (Popular Now Items) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200/60 dark:border-slate-800/60">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">🔥 Popular Now</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-0.5">Most popular devices highly requested by users</p>
          </div>
          <Link href="/top-deals" className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline">View all &rarr;</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingDeals.map((item: any, index: number) => {
            const product = item.product;
            const productName = product?.name || "Unnamed Product";
            const productPrice = product?.price || 0;
            const productLink = product?.productUrl || (product?.slug ? `/product/${product.slug}` : "#");
            
            const placeholderUrl = `https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(productName)}`;

            return (
              <div 
                key={product?.slug || product?.id || index} 
                className="bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group h-full"
              >
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      {product?.retailer_logo && (
                        <img 
                          src={product.retailer_logo} 
                          alt={product?.retailer || "Retailer"} 
                          className="w-5 h-5 object-contain rounded-md"
                        />
                      )}
                      <span className="text-xs font-black text-slate-700 dark:text-slate-300 tracking-tight uppercase">
                        {product?.retailer || "Gadget Store"}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                      In Stock
                    </span>
                  </div>

                  <div className="relative w-full h-44 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center rounded-xl mb-4 overflow-hidden p-2">
                    <img 
                      src={product?.image || placeholderUrl} 
                      alt={productName} 
                      className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <div className="mb-5">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 line-clamp-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-150 leading-snug">
                      {productName}
                    </h3>
                    <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold block mt-1 tracking-wide">
                      🔥 Searched {item.count} times
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/60">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Price</span>
                    <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                      {productPrice > 0 ? `৳ ${productPrice.toLocaleString()}` : "Price N/A"}
                    </span>
                  </div>

                  <a
                    href={productLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 font-bold text-xs uppercase tracking-wider text-white dark:text-brand-darkBg rounded-xl transition-all shadow-sm flex items-center gap-1 bg-teal-600 dark:bg-teal-400 hover:bg-teal-700 dark:hover:bg-teal-500 cursor-pointer"
                  >
                    Buy Now
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 🛒 ৩. Section: Shops we check for you */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200/60 dark:border-slate-800/60">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Shops we check for you</h2>
          <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 tracking-wider uppercase">All live</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {SHOPS.map((shop, idx) => (
            <div 
              key={idx} 
              className="bg-white dark:bg-brand-darkCard border border-slate-200/80 dark:border-slate-800 rounded-xl px-5 py-3 flex items-center gap-3 shadow-sm"
            >
              <span className="w-2.5 h-2.5 bg-teal-500 rounded-full shrink-0"></span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{shop}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ⚙️ ৪. Section: How MobiDeal works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20 border-t border-slate-200/60 dark:border-slate-800/60">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">How MobiDeal works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          {/* স্টেপ ১ */}
          <div className="flex flex-col items-center text-center p-6 bg-white dark:bg-brand-darkCard border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm relative h-full justify-between">
            <div className="w-12 h-12 bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center text-lg font-black mb-6">1</div>
            <div className="text-teal-600 dark:text-teal-400 text-3xl mb-4">🔍</div>
            <h3 className="font-black text-sm text-slate-800 dark:text-white mb-3">Search a phone</h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium leading-relaxed max-w-[200px]">
              Type any model name. We check all 12 Bangladeshi retailers live.
            </p>
          </div>

          {/* স্টেপ ২ */}
          <div className="flex flex-col items-center text-center p-6 bg-white dark:bg-brand-darkCard border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm relative h-full justify-between">
            <div className="w-12 h-12 bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center text-lg font-black mb-6">2</div>
            <div className="text-teal-600 dark:text-teal-400 text-3xl mb-4">📋</div>
            <h3 className="font-black text-sm text-slate-800 dark:text-white mb-3">Compare prices</h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium leading-relaxed max-w-[200px]">
              Results stream in as stores respond. Sort by price or filter in-stock only.
            </p>
          </div>

          {/* স্টেপ ৩ */}
          <div className="flex flex-col items-center text-center p-6 bg-white dark:bg-brand-darkCard border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm relative h-full justify-between">
            <div className="w-12 h-12 bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center text-lg font-black mb-6">3</div>
            <div className="text-teal-600 dark:text-teal-400 text-3xl mb-4">⇄</div>
            <h3 className="font-black text-sm text-slate-800 dark:text-white mb-3">Compare models</h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium leading-relaxed max-w-[200px]">
              Put two phones side by side. Share the link with friends.
            </p>
          </div>

          {/* স্টেপ ৪ */}
          <div className="flex flex-col items-center text-center p-6 bg-white dark:bg-brand-darkCard border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm relative h-full justify-between">
            <div className="w-12 h-12 bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center text-lg font-black mb-6">4</div>
            <div className="text-teal-600 dark:text-teal-400 text-3xl mb-4">↗</div>
            <h3 className="font-black text-sm text-slate-800 dark:text-white mb-3">Buy at the store</h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs font-medium leading-relaxed max-w-[200px]">
              Click "Buy Now" and go straight to the retailer's page.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}