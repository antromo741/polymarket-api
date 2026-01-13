// app/components/MarketBrowser.tsx

'use client';

import { useState, useEffect } from 'react';
import { PolymarketEvent } from '@/lib/types';
import { MarketCard } from './MarketCard';
import { isUserEligible, getUserLocation } from '@/lib/geoblock';

export function MarketBrowser() {
  const [events, setEvents] = useState<PolymarketEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [geoblocked, setGeoblocked] = useState<boolean | null>(null);
  const [userLocation, setUserLocation] = useState<{ country: string; region: string } | null>(null);

  useEffect(() => {
    // Check geoblock status on mount
    checkGeolocation();
  }, []);

  useEffect(() => {
    fetchMarkets();
  }, [selectedTag]);

  const checkGeolocation = async () => {
    try {
      const eligible = await isUserEligible();
      const location = await getUserLocation();
      setGeoblocked(!eligible);
      setUserLocation(location);
    } catch (error) {
      console.error('Geoblock check failed:', error);
    }
  };

  const fetchMarkets = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({ limit: '20' });
      if (selectedTag) {
        params.append('tag_id', selectedTag);
      }

      const response = await fetch(`/api/markets?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch markets');
      }

      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Filter events by search query
  const filteredEvents = events.filter(event => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    const titleMatch = event.title.toLowerCase().includes(query);
    const marketMatch = event.markets.some(m => 
      m.question.toLowerCase().includes(query)
    );
    
    return titleMatch || marketMatch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Prediction Markets
        </h1>
        <p className="text-gray-600">
          Live prediction markets powered by Polymarket
        </p>
        {userLocation && (
          <p className="text-sm text-gray-500 mt-1">
            Your location: {userLocation.country} {userLocation.region && `(${userLocation.region})`}
          </p>
        )}
      </div>

      {/* Geoblock Warning */}
      {geoblocked && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-yellow-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Trading Restricted in Your Region
              </h3>
              <p className="mt-1 text-sm text-yellow-700">
                Based on your location, you cannot place orders on Polymarket. You can still browse markets and view prices.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Search markets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={fetchMarkets}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Refresh
          </button>
        </div>

        {/* Tag filters - expandable in production */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedTag('')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedTag === '' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Markets
          </button>
          {/* Add more tag buttons as needed */}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading markets...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Markets Grid */}
      {!loading && !error && (
        <>
          <div className="mb-4 text-sm text-gray-600">
            Showing {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
          </div>
          
          <div className="space-y-6">
            {filteredEvents.map(event => (
              <div key={event.id} className="space-y-4">
                {event.markets.map(market => (
                  <MarketCard
                    key={market.id}
                    market={market}
                    onClick={() => {
                      console.log('Clicked market:', market.question);
                      // Will add modal functionality next
                    }}
                  />
                ))}
              </div>
            ))}
          </div>

          {filteredEvents.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600">No markets found matching your search.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}