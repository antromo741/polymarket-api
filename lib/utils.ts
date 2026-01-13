// lib/utils.ts

import { PolymarketMarket, ParsedOutcome } from './types';

/**
 * Parse outcomes and prices from a market
 */
export function parseMarketOutcomes(market: PolymarketMarket): ParsedOutcome[] {
  try {
    // Check if outcomes exists and is not "undefined" string
    if (!market.outcomes || market.outcomes === 'undefined' || market.outcomes === 'null') {
      console.warn('Market missing outcomes:', market.question);
      return [];
    }

    const outcomes: string[] = JSON.parse(market.outcomes);
    const prices: string[] = JSON.parse(market.outcomePrices || '[]');
    const tokenIds = market.clobTokenIds || [];

    // Validate we have data
    if (!outcomes || outcomes.length === 0) {
      return [];
    }

    return outcomes.map((name, index) => ({
      name,
      price: parseFloat(prices[index] || '0'),
      tokenId: tokenIds[index] || '',
    }));
  } catch (error) {
    console.error('Error parsing market outcomes:', error);
    return [];
  }
}

/**
 * Format price as percentage
 */
export function formatPriceAsPercentage(price: number): string {
  return `${(price * 100).toFixed(1)}%`;
}

/**
 * Format volume/liquidity with proper units
 */
export function formatCurrency(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;

  // Handle undefined, null, or NaN
  if (num === undefined || num === null || isNaN(num)) {
    return '$0.00';
  }

  if (num >= 1000000) {
    return `$${(num / 1000000).toFixed(2)}M`;
  } else if (num >= 1000) {
    return `$${(num / 1000).toFixed(1)}K`;
  } else {
    return `$${num.toFixed(2)}`;
  }
}

/**
 * Calculate potential profit
 */
export function calculateProfit(
  shares: number,
  buyPrice: number,
  sellPrice: number = 1.0
): number {
  return shares * (sellPrice - buyPrice);
}

/**
 * Check if market is expiring soon (within 24 hours)
 */
export function isExpiringSoon(endDate: string): boolean {
  const end = new Date(endDate);
  const now = new Date();
  const hoursUntilEnd = (end.getTime() - now.getTime()) / (1000 * 60 * 60);
  return hoursUntilEnd <= 24 && hoursUntilEnd > 0;
}
