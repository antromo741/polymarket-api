// lib/order-types.ts

import { Side, OrderType } from '@polymarket/clob-client';

/**
 * Order configuration for placing trades
 */
export interface OrderConfig {
  tokenID: string;          // Which outcome token to trade
  price: number;            // Price per share (0.01 to 0.99)
  size: number;             // Number of shares
  side: Side;               // BUY or SELL
}

/**
 * Market configuration required for order placement
 */
export interface MarketConfig {
  tickSize: string;         // Minimum price increment (e.g., "0.01")
  negRisk: boolean;         // Multi-outcome market flag
}

/**
 * Order types and when to use them
 */
export const ORDER_TYPES = {
  // GTC (Good-Til-Cancelled) - Order stays open until filled or cancelled
  // Use for: Passive market making, limit orders you want to keep open
  GTC: OrderType.GTC,
  
  // FOK (Fill-Or-Kill) - Must fill completely immediately or cancel
  // Use for: When you need exact size or nothing (e.g., rebalancing)
  FOK: OrderType.FOK,
  
  // FAK (Fill-And-Kill) - Fill what you can immediately, cancel the rest
  // Use for: When partial fills are acceptable
  FAK: OrderType.FAK,
  
  // GTD (Good-Til-Date) - Auto-expires at specified time
  // Use for: Time-limited quotes that should expire before an event
  GTD: OrderType.GTD,
};

/**
 * Calculate order cost
 */
export function calculateOrderCost(price: number, size: number): number {
  return price * size;
}

/**
 * Calculate potential profit (for BUY orders)
 */
export function calculatePotentialProfit(
  entryPrice: number,
  size: number,
  exitPrice: number = 1.0
): number {
  return size * (exitPrice - entryPrice);
}

/**
 * Calculate potential return (for SELL orders)
 */
export function calculatePotentialReturn(
  price: number,
  size: number
): number {
  return price * size;
}

/**
 * Example order scenarios
 */
export const ORDER_EXAMPLES = {
  // Scenario 1: Buy "Yes" at 65% probability
  bullishBuy: {
    tokenID: 'example-yes-token-id',
    price: 0.65,
    size: 100,
    side: Side.BUY,
    explanation: 'Betting that outcome will occur. Cost: $65, Max profit: $35 if Yes wins',
  },
  
  // Scenario 2: Sell "Yes" at 40% probability (betting against)
  bearishSell: {
    tokenID: 'example-yes-token-id',
    price: 0.40,
    size: 100,
    side: Side.SELL,
    explanation: 'Betting against outcome. Receive: $40, Max loss: $60 if Yes wins',
  },
  
  // Scenario 3: Small test order
  smallTest: {
    tokenID: 'example-yes-token-id',
    price: 0.50,
    size: 10,
    side: Side.BUY,
    explanation: 'Small test order. Cost: $5, Max profit: $5',
  },
};