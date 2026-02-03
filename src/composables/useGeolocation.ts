/**
 * Geolocation Composable
 * 
 * Manages user geolocation with browser API
 * Provides reactive location state and methods
 */

import { ref, readonly } from 'vue';
import type { Coordinates } from '@/types/maps';

const DEFAULT_CENTER: Coordinates = {
  lat: 41.9028, // Rome
  lng: 12.4964,
};

// Shared state across all components
const userLocation = ref<Coordinates | null>(null);
const locationError = ref<string | null>(null);
const isLoading = ref(false);
const hasAsked = ref(false);

export function useGeolocation() {
  /**
   * Request user's geolocation
   */
  async function requestLocation(): Promise<void> {
    if (hasAsked.value && userLocation.value) {
      return; // Already have location
    }

    if (!navigator.geolocation) {
      locationError.value = 'Geolocalizzazione non supportata';
      userLocation.value = DEFAULT_CENTER;
      return;
    }

    isLoading.value = true;
    hasAsked.value = true;

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes cache
        });
      });

      userLocation.value = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      locationError.value = null;
    } catch (error: any) {
      let errorMessage = 'Errore nel recupero della posizione';
      
      if (error.code === 1) {
        errorMessage = 'Permesso di geolocalizzazione negato';
      } else if (error.code === 2) {
        errorMessage = 'Posizione non disponibile';
      } else if (error.code === 3) {
        errorMessage = 'Timeout nel recupero della posizione';
      }

      locationError.value = errorMessage;
      userLocation.value = DEFAULT_CENTER; // Fallback to Rome
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Get current location or default
   */
  function getLocation(): Coordinates {
    return userLocation.value || DEFAULT_CENTER;
  }

  /**
   * Reset location state
   */
  function resetLocation(): void {
    userLocation.value = null;
    locationError.value = null;
    hasAsked.value = false;
  }

  return {
    // State (readonly to prevent external mutations)
    userLocation: readonly(userLocation),
    locationError: readonly(locationError),
    isLoading: readonly(isLoading),
    hasAsked: readonly(hasAsked),

    // Methods
    requestLocation,
    getLocation,
    resetLocation,

    // Constants
    DEFAULT_CENTER,
  };
}
