// src/types/index.ts

export interface ScrapedProduct {
  retailer_name: string;
  retailer_logo: string;
  product_title: string;
  price_bdt: number;
  availability: 'in_stock' | 'out_of_stock' | string;
  product_url: string;
  match_score: number;
  scraped_at: string;
  product_id: string;
}

export interface TrendingQuery {
  query: string;
  count?: number;
}