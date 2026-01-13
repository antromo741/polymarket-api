// app/components/OrderBook.tsx

'use client';

import { useState, useEffect } from 'react';
import { OrderBook as OrderBookType } from '@/lib/types';
import { clobApi } from '@/lib/clob-api';

interface OrderBookProps {
  tokenId: string;
  outcomeName: string;
}

export function OrderBook({ tokenId, outcomeName }: OrderBookProps) {
  const [orderBook, setOrderBook] = useState<OrderBookType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderBook = async () => {
      try {
        setLoading(true);
        const data = await clobApi.getOrderBook(tokenId);
        setOrderBook(data);
      } catch (error) {
        console.error('Error fetching orderbook:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderBook();
    
    // Refresh every 10 seconds
    const interval = setInterval(fetchOrderBook, 10000);
    return () => clearInterval(interval);
  }, [tokenId]);

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!orderBook) {
    return (
      <div className="text-center py-8 text-gray-600">
        No orderbook data available
      </div>
    );
  }

  const topBids = orderBook.bids.slice(0, 10);
  const topAsks = orderBook.asks.slice(0, 10);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold mb-4">
        Order Book: {outcomeName}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {/* Bids (Buy Orders) */}
        <div>
          <div className="bg-green-50 px-3 py-2 rounded-t-lg">
            <h4 className="font-medium text-green-800">Bids (Buyers)</h4>
          </div>
          <div className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden">
            <div className="grid grid-cols-2 gap-2 p-2 bg-gray-50 text-xs font-medium text-gray-600">
              <div>Price</div>
              <div className="text-right">Size</div>
            </div>
            {topBids.map((bid, index) => (
              <div
                key={index}
                className="grid grid-cols-2 gap-2 p-2 hover:bg-gray-50 border-t border-gray-100"
              >
                <div className="font-mono text-sm text-green-700">
                  ${parseFloat(bid.price).toFixed(3)}
                </div>
                <div className="text-right font-mono text-sm text-gray-700">
                  {parseFloat(bid.size).toFixed(0)}
                </div>
              </div>
            ))}
            {topBids.length === 0 && (
              <div className="p-4 text-center text-gray-500 text-sm">
                No bids
              </div>
            )}
          </div>
        </div>

        {/* Asks (Sell Orders) */}
        <div>
          <div className="bg-red-50 px-3 py-2 rounded-t-lg">
            <h4 className="font-medium text-red-800">Asks (Sellers)</h4>
          </div>
          <div className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden">
            <div className="grid grid-cols-2 gap-2 p-2 bg-gray-50 text-xs font-medium text-gray-600">
              <div>Price</div>
              <div className="text-right">Size</div>
            </div>
            {topAsks.map((ask, index) => (
              <div
                key={index}
                className="grid grid-cols-2 gap-2 p-2 hover:bg-gray-50 border-t border-gray-100"
              >
                <div className="font-mono text-sm text-red-700">
                  ${parseFloat(ask.price).toFixed(3)}
                </div>
                <div className="text-right font-mono text-sm text-gray-700">
                  {parseFloat(ask.size).toFixed(0)}
                </div>
              </div>
            ))}
            {topAsks.length === 0 && (
              <div className="p-4 text-center text-gray-500 text-sm">
                No asks
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500 text-center">
        Updates every 10 seconds
      </div>
    </div>
  );
}