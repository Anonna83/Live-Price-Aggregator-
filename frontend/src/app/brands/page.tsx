"use client";
import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";

interface Product {
  _id: string;
  model: string;
  brand: string;
  price_bdt?: number;
  launch_price_bdt?: number;
  image_url?: string;
  [key: string]: any;
}

interface Brand {
  brand: string;
  count: number;
}

const placeholderUrl = (title: string) =>
  `https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(title || "Phone")}`;

const isKnownPlaceholder = (url?: string): boolean => {
  if (!url) return false;
  const lower = url.toLowerCase();
  return (
    lower.includes("no-image") ||
    lower.includes("no_image") ||
    lower.includes("placeholder") ||
    lower.includes("default-image") ||
    lower.includes("noimage") ||
    lower.includes("coming-soon") ||
    lower.includes("not-available")
  );
};

export default function BrandsFilterPage() {
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [phones, setPhones] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteringBrand, setFilteringBrand] = useState<string | null>(null);

  const extractProducts = (data: any): any[] => {
    if (Array.isArray(data)) return data;
    if (data?.products && Array.isArray(data.products)) return data.products;
    if (data?.data && Array.isArray(data.data)) return data.data;
    if (data?.items && Array.isArray(data.items)) return data.items;
    if (data?.results && Array.isArray(data.results)) return data.results;
    return [];
  };

  useEffect(() => {
    async function fetchBrands() {
      try {
        const brandData = await api.getBrands();
        const brandList = Array.isArray(brandData) ? brandData : [];
        setBrands(
          brandList
            .map((b: any) => ({ brand: b.brand, count: b.count }))
            .sort((a: Brand, b: Brand) => a.brand.localeCompare(b.brand))
        );
      } catch (error) {
        console.error("Brand fetch error:", error);
      }
    }
    fetchBrands();
  }, []);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const data = await api.getProducts({});
        setPhones(extractProducts(data));
      } catch (error) {
        console.error("Fetch Error:", error);
        setPhones([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleBrandChange = async (brand: string) => {
    setFilteringBrand(brand);

    const newSelected = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];

    setSelectedBrands(newSelected);
    setLoading(true);

    try {
      const data = await api.getProducts({
        brand: newSelected.length > 0 ? newSelected.join(',') : undefined
      });
      setPhones(extractProducts(data));
    } catch (error) {
      console.error("Filter Error:", error);
    } finally {
      setLoading(false);
      setFilteringBrand(null);
    }
  };

  const clearFilters = async () => {
    setSelectedBrands([]);
    setLoading(true);
    try {
      const data = await api.getProducts({});
      setPhones(extractProducts(data));
    } catch (error) {
      console.error("Clear Filter Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProductImage = (product: Product): string => {
    const imageUrl = product.image_url;
    if (imageUrl && !isKnownPlaceholder(imageUrl)) {
      return imageUrl;
    }
    return placeholderUrl(product.model || "Phone");
  };

  // ── নতুন: card click করলে এই phone-এর brand+model দিয়ে live
  // search page-এ পাঠানো হবে (যেখানে real-time retailer price scrape
  // হয়ে দেখা যায়), static/empty catalog price দেখানোর বদলে।
  const getSearchUrl = (product: Product): string => {
    const query = `${product.brand} ${product.model}`.trim();
    return `/search?q=${encodeURIComponent(query)}`;
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-black text-center mb-10 text-slate-800">
          Filter By Brand
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-64 bg-white p-6 rounded-2xl h-fit border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-sm text-slate-600 uppercase tracking-wider">
                Brands
              </h2>
              {selectedBrands.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-teal-900 hover:text-teal-700 font-medium"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1 max-h-[600px] overflow-y-auto pr-2">
              {brands.map((item) => (
                <button
                  key={item.brand}
                  onClick={() => handleBrandChange(item.brand)}
                  disabled={filteringBrand === item.brand}
                  className={`
                    text-left px-3 py-2.5 rounded-lg transition-all duration-200
                    flex items-center justify-between w-full
                    ${selectedBrands.includes(item.brand)
                      ? 'bg-teal-900 text-white shadow-md'
                      : 'hover:bg-slate-100 text-slate-700'
                    }
                    ${filteringBrand === item.brand ? 'opacity-50 cursor-wait' : ''}
                  `}
                >
                  <span className="font-medium text-sm">{item.brand}</span>
                  <span className={`
                    text-xs px-2 py-0.5 rounded-full
                    ${selectedBrands.includes(item.brand)
                      ? 'bg-teal-500 text-white'
                      : 'bg-slate-200 text-slate-600'
                    }
                  `}>
                    {item.count}
                  </span>
                </button>
              ))}

              {brands.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">
                  No brands available. Please check your API connection.
                </p>
              )}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-500">
                {loading ? "Loading products..." : `${phones.length} product${phones.length !== 1 ? 's' : ''} found`}
              </p>
              {selectedBrands.length > 0 && (
                <p className="text-sm text-teal-900">
                  Filtering by: {selectedBrands.join(', ')}
                </p>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white p-4 rounded-2xl border border-slate-200 animate-pulse">
                    <div className="h-40 w-full bg-slate-200 rounded-lg mb-3"></div>
                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : phones.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
                <h3 className="text-lg font-bold text-slate-700 mb-2">No Products Found</h3>
                <p className="text-sm text-slate-500">
                  {selectedBrands.length > 0
                    ? `No products available for selected brand${selectedBrands.length > 1 ? 's' : ''}`
                    : 'No products available at the moment'}
                </p>
                {selectedBrands.length > 0 && (
                  <button onClick={clearFilters} className="mt-4 text-teal-900 hover:text-teal-700 font-medium">
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {phones.map((product) => (
                  <Link
                    key={product._id}
                    href={getSearchUrl(product)}
                    className="block bg-white p-4 rounded-2xl border border-slate-200 hover:shadow-lg transition-shadow duration-300 group"
                  >
                    <div className="relative h-48 w-full mb-3 bg-slate-50 rounded-lg overflow-hidden">
                      <Image
                        src={getProductImage(product)}
                        alt={product.model}
                        fill
                        className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = placeholderUrl(product.model);
                        }}
                      />
                    </div>

                    {product.brand && (
                      <div className="text-xs font-medium text-teal-900 uppercase tracking-wider mb-1">
                        {product.brand}
                      </div>
                    )}

                    <h3 className="font-bold text-slate-800 text-sm line-clamp-2 mb-2">
                      {product.model}
                    </h3>

                    <span className="inline-block mt-1 text-xs text-teal-900 group-hover:text-teal-700 font-medium transition-colors">
                      Check Live Price →
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}