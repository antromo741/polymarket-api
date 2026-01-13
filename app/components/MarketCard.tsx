// Update MarketCard.tsx to include modal with OrderForm and OrderBook

'use client';

import { PolymarketMarket } from '@/lib/types';
import { parseMarketOutcomes, formatPriceAsPercentage, formatCurrency, isExpiringSoon } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { clobApi } from '@/lib/clob-api';
import { OrderForm } from './OrderForm';
import { OrderBook } from './OrderBook';

interface MarketCardProps {
  market: PolymarketMarket;
}

export function MarketCard({ market }: MarketCardProps) {
  const outcomes = parseMarketOutcomes(market);
  const [livePrices, setLivePrices] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const expiringSoon = isExpiringSoon(market.endDate);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        setLoading(true);
        const prices = await Promise.all(
          market.clobTokenIds.map(id => clobApi.getMidpointPrice(id))
        );
        setLivePrices(prices);
      } catch (error) {
        console.error('Error fetching live prices:', error);
        setLivePrices(outcomes.map(o => o.price));
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, [market.clobTokenIds]);

  return (
    <>
      <div
        onClick={() => setShowDetails(true)}
        className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
      >
        {/* Previous card content */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {market.question}
            </h3>
            {expiringSoon && (
              <span className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                Expiring Soon
              </span>
            )}
          </div>
          {market.image && (
            <img src={market.image} alt="" className="w-12 h-12 rounded-lg ml-4" />
          )}
        </div>

        <div className="space-y-2 mb-4">
          {outcomes.map((outcome, index) => {
            const displayPrice = loading ? outcome.price : (livePrices[index] || outcome.price);
            const priceChange = !loading && livePrices[index]
              ? ((livePrices[index] - outcome.price) / outcome.price) * 100
              : 0;

            return (
              <div
                key={outcome.tokenId}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <span className="font-medium text-gray-700">{outcome.name}</span>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {formatPriceAsPercentage(displayPrice)}
                  </div>
                  {!loading && livePrices[index] && priceChange !== 0 && (
                    <div className={`text-xs ${priceChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {priceChange > 0 ? '+' : ''}{priceChange.toFixed(2)}%
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-200">
          <div>
            <span className="font-medium">Volume:</span> {formatCurrency(market.volume)}
          </div>
          <div>
            <span className="font-medium">Liquidity:</span> {formatCurrency(market.liquidity)}
          </div>
        </div>
        
        {loading && (
          <div className="mt-2 text-xs text-gray-400 text-center">
            Updating prices...
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowDetails(false)}>
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">{market.question}</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Order Form */}
              <OrderForm market={market} />
              
              {/* Order Books for each outcome */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Market Depth</h3>
                {outcomes.map(outcome => (
                  <OrderBook
                    key={outcome.tokenId}
                    tokenId={outcome.tokenId}
                    outcomeName={outcome.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}