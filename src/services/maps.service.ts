/**
 * Maps Service
 * 
 * Handles geolocation queries and field/game data for map display.
 * Uses PostGIS functions for proximity searches.
 */

import { supabase, handleSupabaseError } from './supabase';
import type { FieldWithGames, Coordinates } from '@/types/maps';
import type { Game } from '@/types/models';

/**
 * Get fields with open games within a radius
 * Uses PostGIS ST_DWithin for proximity search
 * 
 * @param userLocation - User's current coordinates
 * @param radiusKm - Search radius in kilometers
 * @param sport - Optional sport filter
 * @returns Fields with open games count and distance
 */
export async function getFieldsWithOpenGames(
  userLocation: Coordinates | null,
  radiusKm: number = 50,
  sport?: string
): Promise<{ data: FieldWithGames[] | null; error: string | null }> {
  try {
    // Build query for fields
    let query = supabase
      .from('fields')
      .select(`
        *,
        games:games!inner(
          id,
          sport_type,
          starts_at,
          max_players,
          status,
          is_field_prebooked,
          created_by,
          created_at,
          participants:game_participants(count)
        )
      `)
      .eq('games.status', 'open');

    // Filter by sport if provided
    if (sport) {
      query = query.contains('sports_supported', [sport]);
      query = query.eq('games.sport_type', sport);
    }

    const { data: fieldsData, error } = await query;

    if (error) throw error;

    // Process fields to add game count and calculate distance
    const processedFields: FieldWithGames[] = (fieldsData || []).map((field: any) => {
      // Extract coordinates from PostGIS geography
      const locationMatch = field.location?.match(/POINT\(([^ ]+) ([^ ]+)\)/);
      const fieldLng = locationMatch ? parseFloat(locationMatch[1]) : 0;
      const fieldLat = locationMatch ? parseFloat(locationMatch[2]) : 0;

      // Calculate distance if user location is available
      let distance: number | undefined;
      if (userLocation) {
        distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          fieldLat,
          fieldLng
        );
      }

      // Filter and count open games
      const openGames = (field.games || []).filter((g: any) => g.status === 'open');

      return {
        ...field,
        location: {
          lat: fieldLat,
          lng: fieldLng,
        },
        open_games_count: openGames.length,
        open_games: openGames,
        distance,
      };
    });

    // Filter by radius if user location is provided
    let filteredFields = processedFields;
    if (userLocation) {
      filteredFields = processedFields.filter(
        (field) => !field.distance || field.distance <= radiusKm
      );
    }

    // Sort by distance (closest first) if available
    if (userLocation) {
      filteredFields.sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
    }

    return { data: filteredFields, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get open games for a specific field
 * 
 * @param fieldId - Field ID
 * @param sport - Optional sport filter
 * @returns Open games at the field
 */
export async function getOpenGamesForField(
  fieldId: string,
  sport?: string
): Promise<{ data: Game[] | null; error: string | null }> {
  try {
    let query = supabase
      .from('games')
      .select(`
        *,
        field:fields(*),
        participants:game_participants(*, user:users(*)),
        guests:game_guests(*)
      `)
      .eq('field_id', fieldId)
      .eq('status', 'open')
      .order('starts_at', { ascending: true });

    if (sport) {
      query = query.eq('sport_type', sport);
    }

    const { data, error } = await query;

    if (error) throw error;

    return { data: data as Game[], error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * 
 * @param lat1 - Latitude of point 1
 * @param lng1 - Longitude of point 1
 * @param lat2 - Latitude of point 2
 * @param lng2 - Longitude of point 2
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10; // Round to 1 decimal
}

/**
 * Convert degrees to radians
 */
function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Get user's current geolocation
 * 
 * @returns Promise with coordinates or error
 */
export async function getUserLocation(): Promise<{
  coordinates: Coordinates | null;
  accuracy: number | null;
  error: string | null;
}> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        coordinates: null,
        accuracy: null,
        error: 'Geolocation non supportata dal browser',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          accuracy: position.coords.accuracy,
          error: null,
        });
      },
      (error) => {
        let errorMessage = 'Errore nel recupero della posizione';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permesso di geolocalizzazione negato';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Posizione non disponibile';
            break;
          case error.TIMEOUT:
            errorMessage = 'Timeout nel recupero della posizione';
            break;
        }
        resolve({
          coordinates: null,
          accuracy: null,
          error: errorMessage,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  });
}

/**
 * Default center coordinates (Rome, Italy)
 */
export const DEFAULT_CENTER: Coordinates = {
  lat: 41.9028,
  lng: 12.4964,
};

/**
 * Default map zoom level
 */
export const DEFAULT_ZOOM = 12;
