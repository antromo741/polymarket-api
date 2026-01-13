// app/api/markets/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { gammaApi } from '@/lib/gamma-api';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tagId = searchParams.get('tag_id');
    const seriesId = searchParams.get('series_id');
    const limit = parseInt(searchParams.get('limit') || '20');

    let events;

    if (tagId) {
      events = await gammaApi.getEventsByTag(tagId, limit);
    } else if (seriesId) {
      events = await gammaApi.getEventsBySeries(seriesId, limit);
    } else {
      events = await gammaApi.getActiveEvents({ limit });
    }

    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching markets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch markets' },
      { status: 500 }
    );
  }
}