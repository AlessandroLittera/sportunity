/**
 * Sport Filter Store (Pinia)
 * 
 * Global sport filter that affects Games, Fields, and Tournaments views.
 * Provides a centralized way to filter content by sport type.
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export type SportType = 'calcio' | 'padel' | 'tennis' | 'basket' | 'pallavolo' | 'beach_volley';

export interface Sport {
  value: SportType;
  label: string;
  icon: string;
}

export const AVAILABLE_SPORTS: Sport[] = [
  { value: 'calcio', label: 'Calcio', icon: 'mdi-soccer' },
  { value: 'padel', label: 'Padel', icon: 'mdi-tennis' },
  { value: 'tennis', label: 'Tennis', icon: 'mdi-tennis-ball' },
  { value: 'basket', label: 'Basket', icon: 'mdi-basketball' },
  { value: 'pallavolo', label: 'Pallavolo', icon: 'mdi-volleyball' },
  { value: 'beach_volley', label: 'Beach Volley', icon: 'mdi-beach' },
];

export const useSportFilterStore = defineStore('sportFilter', () => {
  // State
  const selectedSport = ref<SportType>('calcio'); // Default to Calcio

  // Getters
  const currentSport = computed(() => {
    return AVAILABLE_SPORTS.find(s => s.value === selectedSport.value) || AVAILABLE_SPORTS[0];
  });

  const sportLabel = computed(() => currentSport.value.label);
  const sportIcon = computed(() => currentSport.value.icon);

  // Actions
  function setSport(sport: SportType) {
    selectedSport.value = sport;
  }

  function resetToDefault() {
    selectedSport.value = 'calcio';
  }

  return {
    // State
    selectedSport,
    
    // Getters
    currentSport,
    sportLabel,
    sportIcon,
    
    // Actions
    setSport,
    resetToDefault,
  };
});
