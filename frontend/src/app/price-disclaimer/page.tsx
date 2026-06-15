import React from "react";

export default function DisclaimerPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
        <h1 className="text-2xl font-black text-slate-900 mb-4">Price Disclaimer</h1>
        <p className="text-xs text-slate-500 leading-relaxed mb-4">
          Prices displayed on MobiDeal are collected from third-party retailer websites and updated daily. 
          We do not directly sell any products. Product prices and stock availability are subject to change without prior notice. 
          We always recommend visiting the respective retailer's official website to confirm the final price and availability before making a purchase.
        </p>
      </div>
    </div>
  );
}