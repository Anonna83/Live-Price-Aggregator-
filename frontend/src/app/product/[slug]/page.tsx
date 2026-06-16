import React from 'react';

interface RetailerPrice {
  retailer: string;
  price: number;
  productUrl: string;
  updatedAt: string;
}

interface PhoneDetails {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  specs: Record<string, string>;
  prices: RetailerPrice[];
}

export default async function ProductDetailsPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params;
  
  let phone: PhoneDetails | null = null;
  let errorMessage: string | null = null;

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/phones/${slug}`, {
      cache: "no-store",
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });

    if (res.ok) {
      phone = await res.json();
    } else if (res.status === 404) {
      errorMessage = "Phone not found in cache. Please search for this phone first so it gets cached in Redis.";
    } else {
      errorMessage = `Server error: ${res.status}`;
    }
  } catch (error) {
    console.error("Error fetching phone details:", error);
    errorMessage = "Failed to connect to the backend server.";
  }

  if (errorMessage || !phone) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 min-h-screen flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-2xl mb-4">⚠️</div>
        <h1 className="text-2xl font-black text-slate-800 mb-2">Data Unavailable</h1>
        <p className="text-slate-500 text-sm max-w-md font-medium">{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 min-h-screen">
      {/* হেডার সেকশন */}
      <div className="border-b border-slate-100 pb-8 mb-8">
        <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-1 rounded-md">
          {phone.brand}
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3 mb-2">
          {phone.name}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* স্পেসিফিকেশন সেকশন */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-black text-slate-800 mb-4">Technical Specifications</h2>
          <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <dl className="divide-y divide-slate-50">
              {phone.specs && Object.entries(phone.specs).map(([key, value], idx) => (
                <div key={idx} className="px-6 py-4 grid grid-cols-3 gap-4 hover:bg-slate-50/50 transition-colors">
                  <dt className="text-xs font-bold text-slate-400 capitalize">{key.replace(/_/g, ' ')}</dt>
                  <dd className="text-xs font-semibold text-slate-700 col-span-2">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* রিটেইলার প্রাইস লিস্ট */}
        <div>
          <h2 className="text-xl font-black text-slate-800 mb-4">Retailer Prices</h2>
          <div className="space-y-4">
            {phone.prices && phone.prices.length > 0 ? (
              phone.prices.map((p, index) => (
                <div key={index} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm flex flex-col justify-between gap-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Store</span>
                      <h3 className="font-bold text-xs text-slate-800">{p.retailer}</h3>
                    </div>
                    <span className="text-sm font-black text-slate-900">
                      ৳{p.price.toLocaleString()}
                    </span>
                  </div>
                  <a 
                    href={p.productUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-slate-900 hover:bg-teal-600 text-white text-center text-xs font-black rounded-xl transition-colors cursor-pointer"
                  >
                    Go to Store
                  </a>
                </div>
              ))
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 p-6 rounded-2xl text-center">
                <p className="text-xs font-bold text-slate-400">No prices available from retailers yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}