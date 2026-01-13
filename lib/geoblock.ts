// lib/geoblock.ts

import { GeoblockResponse } from './types';

/**
 * Check if the current user is in a blocked geographic region
 */
export async function checkGeoblock(): Promise<GeoblockResponse> {
  try {
    const response = await fetch('https://polymarket.com/api/geoblock');
    
    if (!response.ok) {
      throw new Error('Geoblock check failed');
    }
    
    return response.json();
  } catch (error) {
    console.error('Geoblock check error:', error);
    // Fail closed - if we can't verify, assume blocked
    return {
      blocked: true,
      ip: 'unknown',
      country: 'unknown',
      region: 'unknown'
    };
  }
}

/**
 * Check if user is eligible to trade
 */
export async function isUserEligible(): Promise<boolean> {
  const geoData = await checkGeoblock();
  return !geoData.blocked;
}

/**
 * Get user's location for display purposes
 */
export async function getUserLocation(): Promise<{ country: string; region: string }> {
  const geoData = await checkGeoblock();
  return {
    country: geoData.country,
    region: geoData.region
  };
}