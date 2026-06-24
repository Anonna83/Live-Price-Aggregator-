"use client";

import React from "react";

interface ShopOffer {
  retailer_name?: string;
  retailer?: string;
  shop_name?: string;
  shopName?: string;
  product_url?: string;
  productUrl?: string;
  availability?: string;
  inStock?: boolean;
  in_stock?: boolean;
}

interface PopularPhoneCardProps {
  phone: {
    slug?: string;
    name?: string;
    model?: string;
    image?: string;
    image_url?: string;
    prices?: ShopOffer[];
    offers?: ShopOffer[];
    shops?: ShopOffer[];
    retailers?: ShopOffer[];
  };
}

function isMobiledokanPlaceholder(url?: string): boolean {
  return typeof url === "string" && url.includes("mobiledokan");
}

function isShopAvailable(offer: ShopOffer): boolean {
  if (typeof offer.in_stock === "boolean") return offer.in_stock;
  if (typeof offer.inStock === "boolean") return offer.inStock;
  if (offer.availability) {
    const a = offer.availability.toLowerCase();
    return a === "in_stock" || a === "available";
  }
  return true;
}

function getShopName(offer: ShopOffer): string {
  return offer.retailer_name || offer.retailer || offer.shop_name || offer.shopName || "Shop";
}

function getShopUrl(offer: ShopOffer): string | undefined {
  return offer.product_url || offer.productUrl;
}

export default function PopularPhoneCard({ phone }: PopularPhoneCardProps) {
  console.log("PopularPhoneCard phone:", phone); // Debugging log
  const title = phone.name || phone.model || "Unknown Phone";
  const placeholderUrl = `https://placehold.co/300x400/f1f5f9/475569?text=${encodeURIComponent(title)}`;
  const rawImage = phone.image || phone.image_url;
  const displayImage = rawImage && isMobiledokanPlaceholder(rawImage) ? rawImage : placeholderUrl;

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = placeholderUrl;
  };

  const allOffers: ShopOffer[] = phone.prices || phone.offers || phone.shops || phone.retailers || [];
  const availableOffers = allOffers.filter((o) => isShopAvailable(o) && getShopUrl(o));
  const visibleShops = availableOffers.slice(0, 3);
  const extraCount = Math.max(0, availableOffers.length - visibleShops.length);

  return (
    <div className="bg-white dark:bg-brand-darkCard border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col h-full">
      <div className="relative w-full h-44 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-center rounded-xl mb-4 overflow-hidden p-2">
        <img
          src={displayImage}
          alt={title}
          className="max-w-full max-h-full object-contain"
          onError={handleImageError}
        />
      </div>

      <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 line-clamp-2 mb-4 leading-snug">
        {title}
      </h3>

      <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800/60">
        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">
          Available At
        </span>

        {availableOffers.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 mb-3 content-start" style={{ minHeight: "50px" }}>
            {visibleShops.map((offer, idx) => (
              <a
                key={idx}
                href={getShopUrl(offer)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:border-teal-400 hover:text-teal-700 dark:hover:text-teal-400 transition-colors h-fit"
                onClick={(e) => e.stopPropagation()}
              >
                {getShopName(offer)}
              </a>
            ))}
            
              
          </div>
        ) : (
          <div className="mb-3 text-sm text-slate-400">Not available</div>
        )}
      </div>
    </div>
  );
}