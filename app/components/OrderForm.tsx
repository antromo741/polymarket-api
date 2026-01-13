// app/components/OrderForm.tsx

'use client';

import { useState } from 'react';
import { parseMarketOutcomes, calculateProfit } from '@/lib/utils';
import { PolymarketMarket, ParsedOutcome } from '@/lib/types';
import { Side } from '@polymarket/clob-client';

interface OrderFormProps {
  market: PolymarketMarket;
}

type OrderSide = 'BUY' | 'SELL';

export function OrderForm({ market }: OrderFormProps) {
  const outcomes = parseMarketOutcomes(market);
  
  const [selectedOutcome, setSelectedOutcome] = useState<ParsedOutcome>(outcomes[0]);
  const [side, setSide] = useState<OrderSide>('BUY');
  const [price, setPrice] = useState<string>(selectedOutcome.price.toFixed(2));
  const [shares, setShares] = useState<string>('10');
  
  const priceNum = parseFloat(price) || 0;
  const sharesNum = parseFloat(shares) || 0;
  const cost = priceNum * sharesNum;
  const potentialProfit = side === 'BUY' 
    ? calculateProfit(sharesNum, priceNum, 1.0)
    : calculateProfit(sharesNum, 0, priceNum);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // In production, this would call your backend API to place the order
    const orderDetails = {
      market: market.question,
      outcome: selectedOutcome.name,
      tokenId: selectedOutcome.tokenId,
      side,
      price: priceNum,
      shares: sharesNum,
      cost,
      potentialProfit,
    };
    
    console.log('Order submitted (demo only):', orderDetails);
    
    alert(
      `Order simulation complete!\n\n` +
      `${side} ${sharesNum} shares of "${selectedOutcome.name}" at $${priceNum}\n\n` +
      `Cost: $${cost.toFixed(2)}\n` +
      `Potential Profit: $${potentialProfit.toFixed(2)}\n\n` +
      `This is a demo - no actual order was placed.`
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-xl font-bold mb-4">Place Order</h2>
      
      {/* Educational Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-blue-800">
          <strong>Educational Demo:</strong> This interface demonstrates how order placement would work. 
          No actual orders are submitted. In production, this would connect to an authenticated backend 
          that interfaces with Polymarket's CLOB.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Outcome Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Outcome
          </label>
          <select
            value={selectedOutcome.tokenId}
            onChange={(e) => {
              const outcome = outcomes.find(o => o.tokenId === e.target.value)!;
              setSelectedOutcome(outcome);
              setPrice(outcome.price.toFixed(2));
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {outcomes.map(outcome => (
              <option key={outcome.tokenId} value={outcome.tokenId}>
                {outcome.name} (Current: ${outcome.price.toFixed(2)})
              </option>
            ))}
          </select>
        </div>

        {/* Buy/Sell Toggle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Order Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                side === 'BUY'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Buy (Long)
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                side === 'SELL'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Sell (Short)
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {side === 'BUY' 
              ? 'Buy shares if you think this outcome will happen' 
              : 'Sell shares if you think this outcome will NOT happen'}
          </p>
        </div>

        {/* Price Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price per Share ($)
          </label>
          <input
            type="number"
            min="0.01"
            max="0.99"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.50"
          />
          <p className="mt-1 text-sm text-gray-500">
            Min: $0.01 | Max: $0.99 | Tick size: {market.tickSize}
          </p>
        </div>

        {/* Shares Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Shares
          </label>
          <input
            type="number"
            min="1"
            step="1"
            value={shares}
            onChange={(e) => setShares(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="10"
          />
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <h3 className="font-medium text-gray-900 mb-3">Order Summary</h3>
          
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Total Cost:</span>
            <span className="font-medium">${cost.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Potential Profit:</span>
            <span className="font-medium text-green-600">${potentialProfit.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Potential ROI:</span>
            <span className="font-medium">
              {cost > 0 ? ((potentialProfit / cost) * 100).toFixed(1) : 0}%
            </span>
          </div>
          
          <div className="pt-3 border-t border-gray-200 mt-3">
            <p className="text-xs text-gray-600">
              {side === 'BUY' 
                ? `If "${selectedOutcome.name}" wins, you profit $${potentialProfit.toFixed(2)}. If it loses, you lose $${cost.toFixed(2)}.`
                : `You receive $${cost.toFixed(2)} now. If "${selectedOutcome.name}" wins, you lose $${(sharesNum * (1 - priceNum)).toFixed(2)}.`
              }
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!price || !shares || priceNum <= 0 || sharesNum <= 0}
          className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Simulate Order ({side})
        </button>
        
        <p className="text-xs text-center text-gray-500">
          This is a demonstration. No orders will be placed.
        </p>
      </form>
    </div>
  );
}