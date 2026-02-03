/**
 * Map-related type definitions
 * Used for Leaflet map integration and geolocation features
 */

import type { Field, Game } from './models';

/**
 * Geographic coordinates
 */
export interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Field with open games count
 * Used for map markers
 */
export interface FieldWithGames extends Field {
  open_games_count: number;
  open_games?: Game[];
  distance?: number; // Distance from user in km
}

/**
 * Map bounds for viewport
 */
export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

/**
 * User location state
 */
export interface UserLocation {
  coordinates: Coordinates | null;
  accuracy: number | null;
  timestamp: number | null;
  error: string | null;
}

/**
 * Map view state
 */
export interface MapViewState {
  center: Coordinates;
  zoom: number;
  bounds: MapBounds | null;
}

/**
 * Map filter options
 */
export interface MapFilters {
  sport: string | null;
  radius: number; // in km
  showOnlyWithGames: boolean;
}

/**
 * Marker data for map display
 */
export interface MapMarker {
  id: string;
  position: Coordinates;
  field: FieldWithGames;
  icon: string; // Sport icon name
}
