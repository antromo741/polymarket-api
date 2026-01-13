// app/components/MarketCard.tsx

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
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const expiringSoon = isExpiringSoon(market.endDate);
  
  // Check if market has valid token IDs
  const hasTokenIds = market.clobTokenIds && 
                      Array.isArray(market.clobTokenIds) && 
                      market.clobTokenIds.length > 0;

  // Don't render if no valid outcomes at all
  if (!outcomes || outcomes.length === 0) {
    return null;
  }

  useEffect(() => {
    // Only fetch prices if we have valid token IDs
    if (!hasTokenIds) {
      return;
    }

    const fetchPrices = async () => {
      try {
        setLoading(true);
        const prices = await Promise.all(
          market.clobTokenIds.map(id => clobApi.getMidpointPrice(id))
        );
        setLivePrices(prices);
      } catch (error) {
        console.error('Error fetching live prices for:', market.question);
        setLivePrices(outcomes.map(o => o.price));
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, [market.clobTokenIds, hasTokenIds]);

  return (
    <>
      <div
        onClick={() => setShowDetails(true)}
        className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {market.question}
            </h3>
            {expiringSoon && (
              <span className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded mr-2">
                Expiring Soon
              </span>
            )}
            {!hasTokenIds && (
              <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                Not Yet Tradable
              </span>
            )}
          </div>
          {market.image && (
            <img
              src={market.image}
              alt=""
              className="w-12 h-12 rounded-lg ml-4"
            />
          )}
        </div>

        {/* Outcomes */}
        <div className="space-y-2 mb-4">
          {outcomes.map((outcome, index) => {
            const displayPrice = loading ? outcome.price : (livePrices[index] || outcome.price);
            const priceChange = !loading && livePrices[index]
              ? ((livePrices[index] - outcome.price) / outcome.price) * 100
              : 0;

            return (
              <div
                key={outcome.tokenId || index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <span className="font-medium text-gray-700">{outcome.name}</span>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {hasTokenIds ? formatPriceAsPercentage(displayPrice) : '—'}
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

        {/* Metadata */}
        <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-200">
          <div>
            <span className="font-medium">Volume:</span> {formatCurrency(market.volume || '0')}
          </div>
          <div>
            <span className="font-medium">Liquidity:</span> {formatCurrency(market.liquidity || '0')}
          </div>
        </div>
        
        {!hasTokenIds && (
          <div className="mt-2 text-xs text-gray-500 text-center">
            This market will become tradable when it opens
          </div>
        )}
        
        {loading && hasTokenIds && (
          <div className="mt-2 text-xs text-gray-400 text-center">
            Updating prices...
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" 
          onClick={() => setShowDetails(false)}
        >
          <div 
            className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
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
              {/* Show OrderForm only if tradable */}
              {hasTokenIds ? (
                <>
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
                </>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <span className="text-6xl mb-4 block">⏳</span>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Market Not Yet Open
                  </h3>
                  <p className="text-gray-600 mb-4">
                    This market will become tradable soon. Check back later!
                  </p>
                  <div className="space-y-2 text-left max-w-md mx-auto bg-white p-4 rounded-lg border">
                    <h4 className="font-medium text-gray-800">Market Details:</h4>
                    <p className="text-sm text-gray-600">{market.description || 'No description available'}</p>
                    {outcomes.length > 0 && (
                      <>
                        <h4 className="font-medium text-gray-800 mt-4">Possible Outcomes:</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {outcomes.map((outcome, idx) => (
                            <li key={idx}>• {outcome.name}</li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}