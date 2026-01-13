// lib/clob-api.ts

import { OrderBook, PriceResponse } from './types';

const CLOB_API_URL = process.env.NEXT_PUBLIC_CLOB_API_URL || 'https://clob.polymarket.com';

export class ClobAPI {
  private baseUrl: string;

  constructor(baseUrl: string = CLOB_API_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Get current price for a token
   */
  async getPrice(tokenId: string, side: 'buy' | 'sell' = 'buy'): Promise<PriceResponse> {
    const response = await fetch(
      `${this.baseUrl}/price?token_id=${tokenId}&side=${side}`
    );

    if (!response.ok) {
      throw new Error(`CLOB API error: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get midpoint price for a token
   */
  async getMidpointPrice(tokenId: string): Promise<number> {
    const response = await fetch(
      `${this.baseUrl}/midpoint?token_id=${tokenId}`
    );

    if (!response.ok) {
      throw new Error(`CLOB API error: ${response.statusText}`);
    }

    const data = await response.json();
    return parseFloat(data.mid);
  }

  /**
   * Get full orderbook for a token
   */
  async getOrderBook(tokenId: string): Promise<OrderBook> {
    const response = await fetch(
      `${this.baseUrl}/book?token_id=${tokenId}`
    );

    if (!response.ok) {
      throw new Error(`CLOB API error: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get prices for multiple tokens
   */
  async getPrices(tokenIds: string[], side: 'buy' | 'sell' = 'buy'): Promise<PriceResponse[]> {
    const promises = tokenIds.map(id => this.getPrice(id, side));
    return Promise.all(promises);
  }
  
  /**
   * Get fee rate for a token (some markets have fees)
   */
  async getFeeRate(tokenId: string): Promise<number> {
    const response = await fetch(
      `${this.baseUrl}/fee-rate?token_id=${tokenId}`
    );

    if (!response.ok) {
      throw new Error(`CLOB API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.fee_rate_bps || 0;
  }
}

export const clobApi = new ClobAPI();