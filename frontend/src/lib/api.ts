export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ১. ব্যাকএন্ডের নতুন রেসপন্স ফরম্যাটের সাথে মিলিয়ে ইন্টারফেস আপডেট
export interface ProductResult {
  retailer_name: string;
  retailer_logo: string;      // নতুন যুক্ত হয়েছে
  product_title: string;
  price_bdt: number;
  availability: string;       // boolean থেকে string করা হলো (যেমন: 'in_stock')
  product_url: string;
  match_score: number;        // নতুন যুক্ত হয়েছে
  scraped_at: string;         // নতুন যুক্ত হয়েছে
  product_id: string;         // id থেকে product_id করা হলো
}

// ২. সেন্ট্রাল এপিআই ক্লায়েন্ট ইউটিলিটি
class ApiClient {
  private baseUrl: string;

  constructor() {
    // হার্ডকোডেড ngrok বদলে ডাইনামিক এনভায়রনমেন্ট ভ্যারিয়েবল ব্যবহার করা হলো
    this.baseUrl = API_BASE_URL;
  }

  /*
   * GET /api/v1/trending
   * হোমপেজের ট্রেন্ডিং কী-ওয়ার্ডগুলো নিয়ে আসে
   */
  async getTrending(): Promise<string[]> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/trending`, {
        next: { revalidate: 3600 }, // ১ ঘণ্টার জন্য ক্যাশ থাকবে
      });

      if (!res.ok) {
        throw new Error(`Trending fetch failed with status: ${res.status}`);
      }

      return await res.json();
    } catch (error) {
      console.error("❌ Error in getTrending:", error);
      return [];
    }
  }

  /**
   * GET /api/v1/compare
   * দুইটি ফোন মডেলের স্পেসিফিকেশন ও প্রাইস কম্পেয়ার করে
   */
  async getComparison(m1: string, m2: string): Promise<any> {
    try {
      const res = await fetch(
        `${this.baseUrl}/api/v1/compare?m1=${encodeURIComponent(m1)}&m2=${encodeURIComponent(m2)}`,
        { cache: 'no-store' } // কম্পারিজনে সবসময় লেটেস্ট লাইভ প্রাইস দরকার, তাই নো-ক্যাশ
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        // ব্যাকএন্ড ডেভেলপারের এরর ফরম্যাট {"detail": "..."} হ্যান্ডেল করা হলো
        throw new Error(errorData.detail || `Comparison failed with status: ${res.status}`);
      }

      return await res.json();
    } catch (error: any) {
      console.error("❌ Error in getComparison:", error);
      throw error; // এই এরর পেজ লেভেলে ক্যাচ করে ইউজারকে মেসেজ দেখাবো
    }
  }

  /**
   * SSE (Server-Sent Events) এর জন্য ইউটিলিটি লিংক জেনারেটর
   * যেহেতু SSE কল করার জন্য সরাসরি EventSource ব্যবহার করতে হয়, তাই এই মেথডটি শুধু URL বানিয়ে দেবে
   */
  getSearchStreamingUrl(query: string): string {
    return `${this.baseUrl}/api/v1/search?q=${encodeURIComponent(query)}`;
  }

  /**
   * Affiliate Redirect URL জেনারেটর
   * "Buy Now" বাটন বা কার্ডে ক্লিক করলে এই লিংকে হিট হবে
   * ব্যাকএন্ডের নতুন রুল অনুযায়ী পাথ: /api/v1/{retailer}/{product_id}
   */
  getRedirectUrl(retailer: string, productId: string): string {
    return `${this.baseUrl}/api/v1/${encodeURIComponent(retailer)}/${encodeURIComponent(productId)}`;
  }
}

// পুরো প্রজেক্টে ব্যবহারের জন্য ইনস্ট্যান্স এক্সপোর্ট করা হলো
export const api = new ApiClient();