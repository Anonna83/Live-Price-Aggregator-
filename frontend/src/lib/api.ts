export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ProductDetails {
  _id: string;
  slug: string;
  model: string;
  brand: string;
  image_url: string;
  launch_price_bdt: number;
  lowestPrice?: number; // ব্যাকএন্ড থেকে আসা ডাইনামিক প্রাইস
  prices?: { retailer: string; price: number; product_url: string }[]; // রিটেইলার লিংক
  specs: Record<string, any>;
}

// /api/v1/products (get_products_filtered) এর actual response shape
export interface ProductResult {
  _id: string;
  slug: string;
  brand: string;
  model: string;
  image_url?: string;
  launch_price_bdt?: number;
  last_known_price?: number;
  price_bdt: number; // canonical effective price (last_known_price → launch_price_bdt fallback)
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  // ১. সার্চ (Streaming)
  getSearchStreamingUrl(query: string): string {
    return `${this.baseUrl}/api/v1/search?q=${encodeURIComponent(query)}`;
  }

  // ২. ট্রেন্ডিং ফোনস
  async getTrending(): Promise<any[]> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/trending`);
      return res.ok ? await res.json() : [];
    } catch (error) { return []; }
  }

  // ৩. পপুলার ফোনস
  async getPopularPhones(): Promise<any[]> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/phones/popular`);
      return res.ok ? await res.json() : [];
    } catch (error) { return []; }
  }

  // ৪. প্রোডাক্ট ডিটেইলস (Slug দিয়ে)
  async getProductDetails(slug: string): Promise<ProductDetails | null> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/phones/${slug}`);
      if (!res.ok) return null;
      return await res.json();
    } catch (error) {
      console.error(`Error fetching details for ${slug}:`, error);
      return null;
    }
  }

  // ৫. কম্পেয়ার API
  async getComparison(slug1: string, slug2: string): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/compare?phones=${slug1},${slug2}`);
      if (!res.ok) throw new Error("Comparison failed");
      return await res.json();
    } catch (error) {
      throw error;
    }
  }

  // ৬. ক্লিক ট্র্যাকিং (POST Method)
  async logClick(slug: string, retailer: string, source: 'search' | 'compare' | 'popular'): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/api/v1/clicks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, norm_query: slug, retailer, source }),
      });
    } catch (error) {
      console.error("Click log error:", error);
    }
  }

  // ৭. ব্র্যান্ডস লিস্ট
  async getBrands(): Promise<{ brand: string; count: number }[]> {
  try {
    const res = await fetch(`${this.baseUrl}/api/v1/brands`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.brands || []);
  } catch (error) {
    return [];
  }
}

  // ৮. প্রোডাক্টস ফিল্টার (Pagination ও Price Range সহ)
  async getProducts(params: { 
    brand?: string; 
    min_price?: number; 
    max_price?: number; 
    page?: number; 
    limit?: number 
  } = {}): Promise<{ products: ProductResult[]; total: number; count: number }> {
    try {
      const query = new URLSearchParams();
      if (params.brand) query.append('brand', params.brand);
      if (params.min_price !== undefined) query.append('min_price', params.min_price.toString());
      if (params.max_price !== undefined) query.append('max_price', params.max_price.toString());
      
      // Pagination সাপোর্ট যোগ করা হয়েছে
      query.append('page', (params.page || 1).toString());
      query.append('limit', (params.limit || 20).toString());

      const res = await fetch(`${this.baseUrl}/api/v1/products?${query.toString()}`);
      if (!res.ok) return { products: [], total: 0, count: 0 };
      
      const data = await res.json();
      // backend (phones.py /products) `count` রিটার্ন করে, `total` না —
      // দুটোই দিচ্ছি যাতে পুরনো কোনো callers ভেঙে না যায়
      return {
        products: data.products || [],
        total: data.count || 0,
        count: data.count || 0
      };
    } catch (error) {
      console.error("Products Fetch Error:", error);
      return { products: [], total: 0, count: 0 };
    }
  }
}

export const api = new ApiClient();