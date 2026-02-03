/**
 * Fields Store (Pinia)
 * 
 * Manages sports fields/facilities state and operations.
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Field } from '@/types/models';
import * as fieldsService from '@/services/fields.service';

export const useFieldsStore = defineStore('fields', () => {
  // State
  const fields = ref<Field[]>([]);
  const currentField = ref<Field | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const fieldsBySport = computed(() => (sport: string) => 
    fields.value.filter(field => field.sports_supported.includes(sport))
  );

  /**
   * Get fields with active games/tournaments for a specific sport
   * Used for map markers - only show fields that have active content
   */
  const fieldsWithActiveContent = computed(() => (sport: string, games: any[], tournaments: any[]) => {
    return fields.value.filter(field => {
      // Must support the sport
      if (!field.sports_supported.includes(sport)) return false;

      // Check if field has any open games for this sport
      const hasGames = games.some(game => 
        game.field_id === field.id && 
        game.sport_type === sport &&
        game.status === 'open'
      );

      // Check if field has any upcoming tournaments for this sport
      const hasTournaments = tournaments.some(tournament =>
        // Tournaments don't have field_id directly, need to check through games/matches
        tournament.sport_type === sport &&
        tournament.status === 'upcoming'
      );

      return hasGames || hasTournaments;
    });
  });

  // Actions

  /**
   * Fetch all fields
   */
  async function fetchFields() {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await fieldsService.getAllFields();
      
      if (fetchError) {
        error.value = fetchError;
        return;
      }

      if (data) {
        fields.value = data;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch fields';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Fetch nearby fields
   */
  async function fetchNearbyFields(
    lat: number,
    lng: number,
    maxDistanceKm?: number,
    sportType?: string
  ) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await fieldsService.getNearbyFields(
        lat,
        lng,
        maxDistanceKm,
        sportType
      );
      
      if (fetchError) {
        error.value = fetchError;
        return;
      }

      if (data) {
        fields.value = data;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch nearby fields';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Fetch field by ID
   */
  async function fetchFieldById(id: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await fieldsService.getFieldById(id);
      
      if (fetchError) {
        error.value = fetchError;
        return null;
      }

      if (data) {
        currentField.value = data;
        return data;
      }

      return null;
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch field';
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Create a new field (organization only)
   */
  async function createField(fieldData: Omit<Field, 'id' | 'created_at'>) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: createError } = await fieldsService.createField(fieldData);
      
      if (createError) {
        error.value = createError;
        return null;
      }

      if (data) {
        fields.value.unshift(data);
        return data;
      }

      return null;
    } catch (e: any) {
      error.value = e.message || 'Failed to create field';
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Update field
   */
  async function updateField(id: string, updates: Partial<Field>) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: updateError } = await fieldsService.updateField(id, updates);
      
      if (updateError) {
        error.value = updateError;
        return null;
      }

      if (data) {
        // Update in list
        const index = fields.value.findIndex(f => f.id === id);
        if (index !== -1) {
          fields.value[index] = data;
        }
        
        // Update current field if it's the same
        if (currentField.value?.id === id) {
          currentField.value = data;
        }

        return data;
      }

      return null;
    } catch (e: any) {
      error.value = e.message || 'Failed to update field';
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Delete field
   */
  async function deleteField(id: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const { error: deleteError } = await fieldsService.deleteField(id);
      
      if (deleteError) {
        error.value = deleteError;
        return false;
      }

      // Remove from list
      fields.value = fields.value.filter(f => f.id !== id);
      
      // Clear current field if it's the same
      if (currentField.value?.id === id) {
        currentField.value = null;
      }

      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to delete field';
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Clear error
   */
  function clearError() {
    error.value = null;
  }

  /**
   * Clear current field
   */
  function clearCurrentField() {
    currentField.value = null;
  }

  return {
    // State
    fields,
    currentField,
    isLoading,
    error,
    
    // Getters
    fieldsBySport,
    fieldsWithActiveContent,
    
    // Actions
    fetchFields,
    fetchNearbyFields,
    fetchFieldById,
    createField,
    updateField,
    deleteField,
    clearError,
    clearCurrentField,
  };
});
