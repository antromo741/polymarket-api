// lib/types.ts

export interface PolymarketEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  image: string;
  icon: string;
  active: boolean;
  closed: boolean;
  archived: boolean;
  new: boolean;
  featured: boolean;
  restricted: boolean;
  liquidity: string;
  volume: string;
  markets: PolymarketMarket[];
  tags: string[];
}

export interface PolymarketMarket {
  id: string;
  question: string;
  slug: string;
  conditionId: string;
  questionID: string;
  clobTokenIds: string[];
  outcomes: string;  // JSON string of array
  outcomePrices: string;  // JSON string of array
  volume: string;
  liquidity: string;
  description: string;
  startDate: string;
  endDate: string;
  image: string;
  icon: string;
  active: boolean;
  closed: boolean;
  marketMakerAddress: string;
  createdAt: string;
  updatedAt: string;
  new: boolean;
  featured: boolean;
  submitted_by: string;
  archived: boolean;
  restricted: boolean;
  groupItemTitle: string;
  groupItemThreshold: string;
  tickSize: string;
  negRisk: boolean;
  enableOrderBook: boolean;
}

export interface ParsedOutcome {
  name: string;
  price: number;
  tokenId: string;
}

export interface OrderBookEntry {
  price: string;
  size: string;
}

export interface OrderBook {
  market: string;
  asset_id: string;
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
}

export interface PriceResponse {
  price: string;
  side: 'buy' | 'sell';
  timestamp: number;
}

export interface GeoblockResponse {
  blocked: boolean;
  ip: string;
  country: string;
  region: string;
}