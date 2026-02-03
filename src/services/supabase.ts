/**
 * Supabase Client Configuration
 * 
 * This is the single entry point for all Supabase operations.
 * All database access MUST go through this client.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env.local file.'
  );
}

/**
 * Supabase client instance
 * Used for all database operations, realtime subscriptions, and storage
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Auth is disabled in BETA phase
    // This configuration is prepared for future migration to Supabase Auth
    autoRefreshToken: false,
    persistSession: false,
  },
  realtime: {
    // Enable realtime for game joins and notifications
    params: {
      eventsPerSecond: 10,
    },
  },
});

/**
 * Helper function to handle Supabase errors
 */
export function handleSupabaseError(error: any): string {
  if (error?.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

/**
 * Helper function to format PostGIS point for queries
 */
export function formatPoint(lat: number, lng: number): string {
  return `POINT(${lng} ${lat})`;
}

/**
 * Helper function to calculate distance in kilometers using PostGIS
 * This is used in queries to find nearby fields and games
 */
export function buildDistanceQuery(
  tableName: string,
  userLat: number,
  userLng: number,
  maxDistanceKm: number = 50
) {
  return supabase
    .from(tableName)
    .select('*')
    .lte(
      'location',
      `ST_DWithin(location::geography, ST_SetSRID(ST_MakePoint(${userLng}, ${userLat}), 4326)::geography, ${maxDistanceKm * 1000})`
    );
}
