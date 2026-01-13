// lib/fee-handling.ts

/**
 * Fee handling for markets with taker fees
 */

export async function getFeeRate(tokenId: string): Promise<number> {
  const response = await fetch(
    `https://clob.polymarket.com/fee-rate?token_id=${tokenId}`
  );
  const data = await response.json();
  return data.fee_rate_bps || 0;
}

/**
 * Calculate effective fee for a trade
 * Fee varies based on price (peaks at 50% probability)
 */
export function calculateEffectiveFee(
  price: number,
  shares: number,
  feeRateBps: number
): number {
  if (feeRateBps === 0) return 0;
  
  const tradeValue = price * shares;
  
  // Simplified fee formula
  // Actual formula: baseRate × min(price, 1-price) × size
  const effectiveRate = (feeRateBps / 10000) * Math.min(price, 1 - price);
  
  return tradeValue * effectiveRate;
}

/**
 * Example: Check if market has fees and calculate
 */
export async function checkMarketFees(tokenId: string, price: number, shares: number) {
  const feeRateBps = await getFeeRate(tokenId);
  
  if (feeRateBps === 0) {
    console.log('This market has no fees');
    return { hasFees: false, fee: 0 };
  }
  
  const fee = calculateEffectiveFee(price, shares, feeRateBps);
  const effectiveRate = (fee / (price * shares)) * 100;
  
  console.log(`Fee: $${fee.toFixed(2)} (${effectiveRate.toFixed(2)}% effective rate)`);
return { hasFees: true, fee, effectiveRate };
}
