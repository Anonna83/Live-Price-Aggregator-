// lib/api.ts

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ProductDetails {
  _id: string;
  slug: string;
  model: string;
  brand: string;
  image_url: string;
  launch_price_bdt: number;
  lowestPrice?: number;
  prices?: { retailer: string; price: number; product_url: string }[];
  specs: Record<string, any>;
}

export interface ProductResult {
  _id: string;
  slug: string;
  brand: string;
  model: string;
  image_url?: string;
  launch_price_bdt?: number;
  last_known_price?: number;
  price_bdt: number;
}

export interface Suggestion {
  text: string;
  type: 'correction' | 'related' | 'product';
  score?: number;
  product_slug?: string;
  image_url?: string;
  brand?: string;
}

export interface SuggestionResponse {
  query: string;
  normalized_query: string;
  suggestions: Suggestion[];
  has_correction: boolean;
}

export interface ChatRequest {
  message: string;
  session_id?: string;
  product_slug?: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
}

export interface ChatResponse {
  session_id: string;
  reply: string;
  suggestions?: string[];
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  // ──────────────────────────────────────────────
  // Existing methods (kept as before)
  // ──────────────────────────────────────────────

  // 1. Search (Streaming)
  getSearchStreamingUrl(query: string): string {
    return `${this.baseUrl}/api/v1/search?q=${encodeURIComponent(query)}`;
  }

  // 2. Trending phones
  async getTrending(): Promise<any[]> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/trending`);
      return res.ok ? await res.json() : [];
    } catch (error) {
      return [];
    }
  }

  // 3. Popular phones
  async getPopularPhones(): Promise<any[]> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/phones/popular`);
      return res.ok ? await res.json() : [];
    } catch (error) {
      return [];
    }
  }

  // 4. Product details by slug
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

  // 5. Comparison
  async getComparison(slug1: string, slug2: string): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/compare?phones=${slug1},${slug2}`);
      if (!res.ok) throw new Error('Comparison failed');
      return await res.json();
    } catch (error) {
      throw error;
    }
  }

  // 6. General click tracking (deprecated? keep for backward)
  // 6. General click tracking (for view details, etc.)
async logClick(slug: string, retailer: string, source: 'search' | 'compare' | 'popular'): Promise<void> {
  // ✅ Skip if backend not available (development only)
  if (process.env.NODE_ENV === 'development' && !process.env.NEXT_PUBLIC_API_URL) {
    console.log('[Dev] Skipping click tracking');
    return;
  }

  try {
    // ✅ Changed endpoint to '/clicks' (without /buy-now)
    await fetch(`${this.baseUrl}/api/v1/clicks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, norm_query: slug, retailer, source }),
    });
  } catch (error) {
    // Silent fail – don't break user experience
    console.debug('Click log error (ignored):', error);
  }
}

// 7. Buy Now click tracking (fire-and-forget)
async logBuyNowClick(
  slug: string,
  retailer: string,
  source: 'search' | 'compare' | 'popular' = 'search'
): Promise<void> {
  // ✅ Skip if backend not available
  if (process.env.NODE_ENV === 'development' && !process.env.NEXT_PUBLIC_API_URL) {
    console.log('[Dev] Skipping buy-now click tracking');
    return;
  }

  try {
    await fetch(`${this.baseUrl}/api/v1/clicks/buy-now`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug,
        norm_query: slug,
        retailer,
        source,
      }),
      keepalive: true,
    });
  } catch (error) {
    // fail silently, never block user
    console.debug('Buy-now click error (ignored):', error);
  }
}
  // 8. Brands list
  async getBrands(): Promise<{ brand: string; count: number }[]> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/brands`);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : data.brands || [];
    } catch (error) {
      return [];
    }
  }

  // 9. Products filter (with pagination)
  // 9. Products filter (with pagination) – FIXED
async getProducts(params: {
  brand?: string;
  min_price?: number;
  max_price?: number;
  page?: number;
  limit?: number;
} = {}): Promise<{ products: ProductResult[]; total: number; count: number }> {
  try {
    const query = new URLSearchParams();
    if (params.brand) query.append('brand', params.brand);
    if (params.min_price !== undefined) query.append('min_price', params.min_price.toString());
    if (params.max_price !== undefined) query.append('max_price', params.max_price.toString());
    query.append('page', (params.page || 1).toString());
    query.append('limit', (params.limit || 20).toString());

    const res = await fetch(`${this.baseUrl}/api/v1/products?${query.toString()}`);
    if (!res.ok) return { products: [], total: 0, count: 0 };

    const data = await res.json();
    return {
      products: data.products || [],
      total: data.count || 0,
      count: data.count || 0,
    };
  } catch (error) {
    console.error('Products Fetch Error:', error);
    // ✅ Return empty result instead of throwing
    return { products: [], total: 0, count: 0 };
  }
}
 
  /**
   * Get search suggestions / "Did you mean" corrections.
   * @param query - user input (e.g., "ophone 15")
   * @returns Promise with suggestions and correction flag
   */
  // lib/api.ts - getSearchSuggestions মেথডটি প্রতিস্থাপন করুন

async getSearchSuggestions(query: string): Promise<SuggestionResponse> {
  if (!query || query.length < 2) {
    return { query, normalized_query: query, suggestions: [], has_correction: false };
  }
  try {
    // ✅ limit=10 যোগ করা হয়েছে
    const res = await fetch(
      `${this.baseUrl}/api/v1/search/suggest?q=${encodeURIComponent(query)}&limit=10`
    );
    
    // ❌ আগে এখানে error throw করতাম, এখন আমরা আলাদা হ্যান্ডেল করছি
    if (!res.ok) {
      // Rate limit চিহ্নিত করুন
      if (res.status === 429) {
        throw { status: 429, message: 'Rate limit exceeded' };
      }
      throw new Error(`Suggestions API error: ${res.status}`);
    }
    
    const data = await res.json();
    return {
      query: data.query || query,
      normalized_query: data.normalized_query || query,
      suggestions: data.suggestions || [],
      has_correction: data.has_correction || false,
    };
  } catch (error) {
    // ❌ আগে আমরা error খেয়ে ফেলতাম, এখন আমরা error throw করছি
    // যাতে SearchBar হ্যান্ডেল করতে পারে
    console.error('Suggestion API error:', error);
    throw error; // ✅ পুনরায় throw করুন
  }
}

  // ──────────────────────────────────────────────
  // NEW: Chatbot
  // ──────────────────────────────────────────────

  /**
   * Send a chat message to the AI assistant.
   * @param params - message, session_id, optional product_slug and history
   * @returns Promise with reply and updated session_id
   */
  async sendChatMessage(params: ChatRequest): Promise<ChatResponse> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Chat API failed');
      }
      return await res.json();
    } catch (error) {
      console.error('Chat error:', error);
      // Return a graceful fallback
      return {
        session_id: params.session_id || '',
        reply: "I'm having trouble responding right now. Please try again in a moment.",
        suggestions: [],
      };
    }
  }
}

export const api = new ApiClient();