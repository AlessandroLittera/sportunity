/**
 * Fields Service
 * 
 * Handles all database operations related to sports fields/facilities.
 * This service is used by the fields Pinia store.
 */

import { supabase, handleSupabaseError } from './supabase';
import type { Field } from '@/types/models';

/**
 * Get all fields
 */
export async function getAllFields(): Promise<{ data: Field[] | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('fields')
      .select('*')
      .order('name');

    if (error) throw error;

    return { data: data as Field[], error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get fields nearby user location using PostGIS
 * @param lat User latitude
 * @param lng User longitude
 * @param maxDistanceKm Maximum distance in kilometers (default: 50km)
 * @param sportType Optional sport filter
 */
export async function getNearbyFields(
  lat: number,
  lng: number,
  maxDistanceKm: number = 50,
  sportType?: string
): Promise<{ data: Field[] | null; error: string | null }> {
  try {
    let query = supabase
      .from('fields')
      .select('*')
      .order('name');

    // Filter by sport if provided
    if (sportType) {
      query = query.contains('sports_supported', [sportType]);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Calculate distance for each field (client-side for now)
    // In production, this should be done with PostGIS ST_Distance
    const fieldsWithDistance = (data as Field[]).map((field) => {
      const distance = calculateDistance(
        lat,
        lng,
        field.location.lat,
        field.location.lng
      );
      return { ...field, distance };
    });

    // Filter by distance and sort
    const nearbyFields = fieldsWithDistance
      .filter((field) => field.distance <= maxDistanceKm)
      .sort((a, b) => a.distance - b.distance);

    return { data: nearbyFields, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get field by ID
 */
export async function getFieldById(id: string): Promise<{ data: Field | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('fields')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    return { data: data as Field, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Create a new field (organization only)
 */
export async function createField(field: Omit<Field, 'id' | 'created_at'>): Promise<{ data: Field | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('fields')
      .insert([field])
      .select()
      .single();

    if (error) throw error;

    return { data: data as Field, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Update field
 */
export async function updateField(id: string, updates: Partial<Field>): Promise<{ data: Field | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('fields')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return { data: data as Field, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Delete field
 */
export async function deleteField(id: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('fields')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Helper: Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
