// app/components/MarketBrowser.tsx

'use client';

import { useState, useEffect } from 'react';
import { PolymarketEvent } from '@/lib/types';
import { MarketCard } from './MarketCard';
import { isUserEligible, getUserLocation } from '@/lib/geoblock';

type Category = 'all' | 'chess' | 'crypto' | 'politics' | 'sports' | 'ai';

export function MarketBrowser() {
  const [allEvents, setAllEvents] = useState<PolymarketEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<PolymarketEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>('chess');
  const [geoblocked, setGeoblocked] = useState<boolean | null>(null);
  const [userLocation, setUserLocation] = useState<{ country: string; region: string } | null>(null);

  // Chess event slugs to always fetch
  const CHESS_EVENT_SLUGS = [
    'speed-chess-championship-20252026-winner',
    '2026-fide-candidates-tournament-qualifiers'
  ];

  // Category keywords for filtering
  const CATEGORY_KEYWORDS = {
    chess: ['chess', 'carlsen', 'nakamura', 'fide', 'grandmaster'],
    crypto: ['bitcoin', 'btc', 'ethereum', 'eth', 'crypto', 'cryptocurrency', 'solana', 'dogecoin', 'blockchain'],
    politics: ['trump', 'biden', 'election', 'president', 'congress', 'senate', '政治'],
    sports: ['nba', 'nfl', 'mlb', 'soccer', 'basketball', 'football', 'hockey'],
    ai: ['ai', 'artificial intelligence', 'openai', 'gpt', 'chatgpt', 'deepmind', 'claude'],
  };

  useEffect(() => {
    checkGeolocation();
    fetchAllMarkets();
  }, []);

  useEffect(() => {
    filterEventsByCategory();
  }, [activeCategory, allEvents]);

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

  const fetchAllMarkets = async () => {
    try {
      setLoading(true);
      setError(null);

      const fetchedEvents: PolymarketEvent[] = [];

      // 1. Fetch specific chess events by slug
      for (const slug of CHESS_EVENT_SLUGS) {
        try {
          const response = await fetch(`/api/markets?slug=${slug}`);
          if (response.ok) {
            const events = await response.json();
            if (events && events.length > 0) {
              fetchedEvents.push(events[0]);
              console.log(`✅ Fetched chess event: ${events[0].title}`);
            }
          }
        } catch (err) {
          console.error(`Error fetching ${slug}:`, err);
        }
      }

      // 2. Fetch 20 general active events
      try {
        const response = await fetch('/api/markets?limit=20');
        if (response.ok) {
          const generalEvents = await response.json();
          
          // Add events that aren't already in our list (avoid duplicates)
          const existingIds = new Set(fetchedEvents.map(e => e.id));
          generalEvents.forEach((event: PolymarketEvent) => {
            if (!existingIds.has(event.id)) {
              fetchedEvents.push(event);
            }
          });
          
          console.log(`✅ Fetched ${generalEvents.length} general events`);
        }
      } catch (err) {
        console.error('Error fetching general events:', err);
      }
      
      console.log('Total events loaded:', fetchedEvents.length);
      setAllEvents(fetchedEvents);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const filterEventsByCategory = () => {
    if (activeCategory === 'all') {
      setFilteredEvents(allEvents);
      return;
    }

    const keywords = CATEGORY_KEYWORDS[activeCategory];
    
    const filtered = allEvents.filter(event => {
      const eventText = `${event.title} ${event.description || ''}`.toLowerCase();
      const hasKeywordInEvent = keywords.some(keyword => eventText.includes(keyword.toLowerCase()));
      
      const hasKeywordInMarket = event.markets?.some(m => {
        const marketText = m.question?.toLowerCase() || '';
        return keywords.some(keyword => marketText.includes(keyword.toLowerCase()));
      });
      
      return hasKeywordInEvent || hasKeywordInMarket;
    });

    setFilteredEvents(filtered);
  };

  // Count renderable markets
  const renderableMarkets = filteredEvents.reduce((count, event) => {
    const validMarkets = event.markets?.filter(m => 
      m.clobTokenIds && 
      Array.isArray(m.clobTokenIds) && 
      m.clobTokenIds.length > 0 &&
      m.outcomes &&
      m.outcomes !== 'undefined'
    ) || [];
    return count + validMarkets.length;
  }, 0);

  const categories = [
    { id: 'all' as Category, label: 'All Markets', emoji: '🌐' },
    { id: 'chess' as Category, label: 'Chess', emoji: '♟️' },
    { id: 'crypto' as Category, label: 'Crypto', emoji: '₿' },
    { id: 'politics' as Category, label: 'Politics', emoji: '🏛️' },
    { id: 'sports' as Category, label: 'Sports', emoji: '⚽' },
    { id: 'ai' as Category, label: 'AI', emoji: '🤖' },
  ];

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
        <p className="text-sm text-gray-500 mt-2">
          <strong>Demo:</strong> Click category buttons to filter markets. 
          This shows how you can customize your site for any niche.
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

      {/* Category Filter Buttons */}
      <div className="mb-6">
        <div className="flex gap-2 flex-wrap">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="mr-2">{category.emoji}</span>
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Refresh Button */}
      <div className="mb-6">
        <button
          onClick={fetchAllMarkets}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
        >
          {loading ? 'Loading...' : 'Refresh Markets'}
        </button>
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
            {renderableMarkets > 0 && (
              <span> with {renderableMarkets} tradable market{renderableMarkets !== 1 ? 's' : ''}</span>
            )}
            <span className="text-gray-400 ml-2">
              (from {allEvents.length} total loaded)
            </span>
          </div>
          
          {filteredEvents.length > 0 ? (
            <div className="space-y-6">
              {filteredEvents.map(event => (
                <div key={event.id} className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                      {event.title}
                    </h2>
                    {event.description && (
                      <p className="text-sm text-gray-600 mb-3">{event.description}</p>
                    )}
                    {event.slug && (
                      <a 
                        href={`https://polymarket.com/event/${event.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-800 inline-block"
                      >
                        View on Polymarket →
                      </a>
                    )}
                  </div>
                  {event.markets?.map(market => (
                    <MarketCard key={market.id} market={market} />
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <span className="text-6xl mb-4 block">
                {categories.find(c => c.id === activeCategory)?.emoji || '🌐'}
              </span>
              <p className="text-gray-700 mb-2 text-lg font-medium">
                No {activeCategory} markets found
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Try selecting a different category or refresh markets
              </p>
              <button
                onClick={() => setActiveCategory('all')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Show All Markets
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}