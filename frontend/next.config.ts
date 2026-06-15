import type { NextConfig } from "next";

const nextConfig: NextConfig = { 
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**', // ডেভেলপমেন্টের সুবিধার্থে আপাতত সব ডোমেইনের ইমেজ এলাও করা হলো
      },
    ],
  },
};

export default nextConfig;
  /* config options here */
