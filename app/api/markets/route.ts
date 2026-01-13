// app/api/markets/route.ts

import { NextRequest, NextResponse } from 'next/server';

const GAMMA_API_URL = 'https://gamma-api.polymarket.com';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const slug = searchParams.get('slug');
    const tagId = searchParams.get('tag_id');
    const seriesId = searchParams.get('series_id');
    const limit = searchParams.get('limit') || '20';

    let url: string;

    if (slug) {
      // Try fetching by slug - Polymarket uses /events?slug= not /events/{slug}
      url = `${GAMMA_API_URL}/events?slug=${slug}`;
      
      console.log('Fetching from:', url);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        console.error(`Failed to fetch slug ${slug}:`, response.status, await response.text());
        return NextResponse.json(
          { error: `Failed to fetch event: ${slug}` },
          { status: response.status }
        );
      }
      
      const data = await response.json();
      
      // The API returns an array when using ?slug=
      return NextResponse.json(Array.isArray(data) ? data : [data]);
      
    } else if (tagId) {
      url = `${GAMMA_API_URL}/events?tag_id=${tagId}&active=true&closed=false&limit=${limit}`;
      
    } else if (seriesId) {
      url = `${GAMMA_API_URL}/events?series_id=${seriesId}&active=true&closed=false&limit=${limit}`;
      
    } else {
      url = `${GAMMA_API_URL}/events?active=true&closed=false&limit=${limit}`;
    }

    console.log('Fetching from:', url);
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error('Gamma API error:', response.status, await response.text());
      return NextResponse.json(
        { error: 'Failed to fetch from Gamma API' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error in /api/markets:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}