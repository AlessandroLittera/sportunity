/**
 * Map Store
 * 
 * Manages map state, user location, and field/game data for map display.
 * Integrates with Leaflet map component and provides real-time updates.
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { 
  getFieldsWithOpenGames, 
  getOpenGamesForField,
  getUserLocation,
  DEFAULT_CENTER,
  DEFAULT_ZOOM
} from '@/services/maps.service';
import { supabase } from '@/services/supabase';
import type { 
  Coordinates, 
  FieldWithGames, 
  UserLocation, 
  MapViewState,
  MapFilters 
} from '@/types/maps';
import type { Game } from '@/types/models';

export const useMapStore = defineStore('map', () => {
  // State
  const fields = ref<FieldWithGames[]>([]);
  const selectedField = ref<FieldWithGames | null>(null);
  const selectedFieldGames = ref<Game[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // User location
  const userLocation = ref<UserLocation>({
    coordinates: null,
    accuracy: null,
    timestamp: null,
    error: null,
  });

  // Map view state
  const mapView = ref<MapViewState>({
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
    bounds: null,
  });

  // Filters
  const filters = ref<MapFilters>({
    sport: null,
    radius: 50, // km
    showOnlyWithGames: true,
  });

  // Real-time subscription
  let gamesSubscription: any = null;

  // Computed
  const hasUserLocation = computed(() => userLocation.value.coordinates !== null);

  const filteredFields = computed(() => {
    let result = fields.value;

    // Filter by sport
    if (filters.value.sport) {
      result = result.filter(field => 
        field.sports_supported.includes(filters.value.sport!)
      );
    }

    // Filter by games availability
    if (filters.value.showOnlyWithGames) {
      result = result.filter(field => field.open_games_count > 0);
    }

    return result;
  });

  // Actions

  /**
   * Initialize map with user location
   */
  async function initializeMap() {
    loading.value = true;
    error.value = null;

    try {
      // Try to get user location
      const locationResult = await getUserLocation();
      
      if (locationResult.coordinates) {
        userLocation.value = {
          coordinates: locationResult.coordinates,
          accuracy: locationResult.accuracy,
          timestamp: Date.now(),
          error: null,
        };
        
        // Center map on user location
        mapView.value.center = locationResult.coordinates;
      } else {
        userLocation.value.error = locationResult.error;
        // Use default center (Rome)
        mapView.value.center = DEFAULT_CENTER;
      }

      // Load fields with games
      await loadFieldsWithGames();

      // Subscribe to real-time updates
      subscribeToGameUpdates();
    } catch (err) {
      error.value = 'Errore nell\'inizializzazione della mappa';
      console.error(err);
    } finally {
      loading.value = false;
    }
  }

  /**
   * Load fields with open games
   */
  async function loadFieldsWithGames() {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await getFieldsWithOpenGames(
        userLocation.value.coordinates,
        filters.value.radius,
        filters.value.sport || undefined
      );

      if (fetchError) {
        error.value = fetchError;
      } else {
        fields.value = data || [];
      }
    } catch (err) {
      error.value = 'Errore nel caricamento dei campi';
      console.error(err);
    } finally {
      loading.value = false;
    }
  }

  /**
   * Select a field and load its games
   */
  async function selectField(field: FieldWithGames) {
    selectedField.value = field;
    loading.value = true;

    try {
      const { data, error: fetchError } = await getOpenGamesForField(
        field.id,
        filters.value.sport || undefined
      );

      if (fetchError) {
        error.value = fetchError;
      } else {
        selectedFieldGames.value = data || [];
      }
    } catch (err) {
      error.value = 'Errore nel caricamento delle partite';
      console.error(err);
    } finally {
      loading.value = false;
    }
  }

  /**
   * Deselect field
   */
  function deselectField() {
    selectedField.value = null;
    selectedFieldGames.value = [];
  }

  /**
   * Update sport filter
   */
  async function setSportFilter(sport: string | null) {
    filters.value.sport = sport;
    await loadFieldsWithGames();
  }

  /**
   * Update radius filter
   */
  async function setRadiusFilter(radius: number) {
    filters.value.radius = radius;
    await loadFieldsWithGames();
  }

  /**
   * Center map on user location
   */
  async function centerOnUser() {
    if (!hasUserLocation.value) {
      // Try to get location again
      const locationResult = await getUserLocation();
      
      if (locationResult.coordinates) {
        userLocation.value = {
          coordinates: locationResult.coordinates,
          accuracy: locationResult.accuracy,
          timestamp: Date.now(),
          error: null,
        };
        mapView.value.center = locationResult.coordinates;
      } else {
        userLocation.value.error = locationResult.error;
        error.value = locationResult.error;
      }
    } else {
      mapView.value.center = userLocation.value.coordinates!;
    }
  }

  /**
   * Update map center
   */
  function setMapCenter(center: Coordinates) {
    mapView.value.center = center;
  }

  /**
   * Update map zoom
   */
  function setMapZoom(zoom: number) {
    mapView.value.zoom = zoom;
  }

  /**
   * Subscribe to real-time game updates
   */
  function subscribeToGameUpdates() {
    // Unsubscribe from previous subscription
    if (gamesSubscription) {
      gamesSubscription.unsubscribe();
    }

    // Subscribe to games table changes
    gamesSubscription = supabase
      .channel('map-games-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'games',
          filter: 'status=eq.open',
        },
        (payload) => {
          console.log('Game update received:', payload);
          // Reload fields when games change
          loadFieldsWithGames();
        }
      )
      .subscribe();
  }

  /**
   * Unsubscribe from real-time updates
   */
  function unsubscribeFromUpdates() {
    if (gamesSubscription) {
      gamesSubscription.unsubscribe();
      gamesSubscription = null;
    }
  }

  /**
   * Reset store
   */
  function reset() {
    fields.value = [];
    selectedField.value = null;
    selectedFieldGames.value = [];
    loading.value = false;
    error.value = null;
    userLocation.value = {
      coordinates: null,
      accuracy: null,
      timestamp: null,
      error: null,
    };
    mapView.value = {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      bounds: null,
    };
    filters.value = {
      sport: null,
      radius: 50,
      showOnlyWithGames: true,
    };
    unsubscribeFromUpdates();
  }

  return {
    // State
    fields,
    selectedField,
    selectedFieldGames,
    loading,
    error,
    userLocation,
    mapView,
    filters,

    // Computed
    hasUserLocation,
    filteredFields,

    // Actions
    initializeMap,
    loadFieldsWithGames,
    selectField,
    deselectField,
    setSportFilter,
    setRadiusFilter,
    centerOnUser,
    setMapCenter,
    setMapZoom,
    subscribeToGameUpdates,
    unsubscribeFromUpdates,
    reset,
  };
});
