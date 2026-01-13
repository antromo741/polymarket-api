// lib/gamma-api.ts

import { PolymarketEvent, PolymarketMarket } from './types';

const GAMMA_API_URL = process.env.NEXT_PUBLIC_GAMMA_API_URL || 'https://gamma-api.polymarket.com';

export class GammaAPI {
  private baseUrl: string;

  constructor(baseUrl: string = GAMMA_API_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Fetch active events with optional filtering
   */
  async getActiveEvents(params?: {
    limit?: number;
    offset?: number;
    tag_id?: string;
    series_id?: string;
  }): Promise<PolymarketEvent[]> {
    const queryParams = new URLSearchParams({
      active: 'true',
      closed: 'false',
      ...params,
    } as any);

    const response = await fetch(
      `${this.baseUrl}/events?${queryParams.toString()}`
    );

    if (!response.ok) {
      throw new Error(`Gamma API error: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Fetch events by tag (e.g., chess, crypto, politics)
   */
  async getEventsByTag(tagId: string, limit: number = 20): Promise<PolymarketEvent[]> {
    return this.getActiveEvents({ tag_id: tagId, limit });
  }

  /**
   * Fetch events by sports series
   */
  async getEventsBySeries(seriesId: string, limit: number = 20): Promise<PolymarketEvent[]> {
    return this.getActiveEvents({ series_id: seriesId, limit });
  }

  /**
   * Get all available tags for market discovery
   */
  async getTags(): Promise<any[]> {
    const response = await fetch(`${this.baseUrl}/tags?limit=100`);
    
    if (!response.ok) {
      throw new Error(`Gamma API error: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get specific market by slug
   */
  async getMarketBySlug(slug: string): Promise<PolymarketMarket> {
    const response = await fetch(`${this.baseUrl}/markets?slug=${slug}`);
    
    if (!response.ok) {
      throw new Error(`Gamma API error: ${response.statusText}`);
    }

    const markets = await response.json();
    return markets[0];
  }

  /**
   * Get event by ID with full market details
   */
  async getEventById(eventId: string): Promise<PolymarketEvent> {
    const response = await fetch(`${this.baseUrl}/events/${eventId}`);
    
    if (!response.ok) {
      throw new Error(`Gamma API error: ${response.statusText}`);
    }

    return response.json();
  }
}

export const gammaApi = new GammaAPI();