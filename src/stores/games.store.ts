/**
 * Games Store (Pinia)
 * 
 * Manages games/matches state and operations.
 * Includes realtime subscription management.
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Game } from '@/types/models';
import type { RealtimeChannel } from '@supabase/supabase-js';
import * as gamesService from '@/services/games.service';
import { useAuthStore } from './auth.store';

export const useGamesStore = defineStore('games', () => {
  // State
  const games = ref<Game[]>([]);
  const currentGame = ref<Game | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const realtimeChannel = ref<any>(null);

  // Getters
  const openGames = computed(() => 
    games.value.filter(game => game.status === 'open')
  );

  const confirmedGames = computed(() => 
    games.value.filter(game => game.status === 'confirmed')
  );

  const myGames = computed(() => {
    const authStore = useAuthStore();
    if (!authStore.currentUser) return [];
    
    return games.value.filter(game => 
      game.participants?.some(p => p.user_id === authStore.currentUser?.id) ||
      game.created_by === authStore.currentUser?.id
    );
  });

  // Actions

  /**
   * Fetch all games
   */
  async function fetchGames() {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await gamesService.getAllGames();
      
      if (fetchError) {
        error.value = fetchError;
        return;
      }

      if (data) {
        games.value = data;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch games';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Fetch nearby games
   */
  async function fetchNearbyGames(
    lat: number,
    lng: number,
    maxDistanceKm?: number,
    sportType?: string,
    date?: string
  ) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await gamesService.getNearbyGames(
        lat,
        lng,
        maxDistanceKm,
        sportType,
        date
      );
      
      if (fetchError) {
        error.value = fetchError;
        return;
      }

      if (data) {
        games.value = data;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch nearby games';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Fetch game by ID
   */
  async function fetchGameById(id: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await gamesService.getGameById(id);
      
      if (fetchError) {
        error.value = fetchError;
        return null;
      }

      if (data) {
        currentGame.value = data;
        return data;
      }

      return null;
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch game';
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Create a new game
   */
  async function createGame(gameData: Omit<Game, 'id' | 'created_at' | 'status'>) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: createError } = await gamesService.createGame(gameData);
      
      if (createError) {
        error.value = createError;
        return null;
      }

      if (data) {
        games.value.unshift(data);
        return data;
      }

      return null;
    } catch (e: any) {
      error.value = e.message || 'Failed to create game';
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Join a game
   */
  async function joinGame(gameId: string, userId: string) {
    error.value = null;

    try {
      const { error: joinError } = await gamesService.joinGame(gameId, userId);
      
      if (joinError) {
        error.value = joinError;
        return false;
      }

      // Refresh game data
      await fetchGameById(gameId);
      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to join game';
      return false;
    }
  }

  /**
   * Leave a game
   */
  async function leaveGame(gameId: string, userId: string) {
    error.value = null;

    try {
      const { error: leaveError } = await gamesService.leaveGame(gameId, userId);
      
      if (leaveError) {
        error.value = leaveError;
        return false;
      }

      // Refresh game data
      await fetchGameById(gameId);
      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to leave game';
      return false;
    }
  }

  /**
   * Add guest to game
   */
  async function addGuest(
    gameId: string,
    firstName: string,
    lastName: string,
    invitedBy: string
  ) {
    error.value = null;

    try {
      const { error: addError } = await gamesService.addGuest(
        gameId,
        firstName,
        lastName,
        invitedBy
      );
      
      if (addError) {
        error.value = addError;
        return false;
      }

      // Refresh game data
      await fetchGameById(gameId);
      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to add guest';
      return false;
    }
  }

  /**
   * Subscribe to realtime updates for a game
   */
  function subscribeToGame(gameId: string) {
    // Unsubscribe from previous channel if exists
    if (realtimeChannel.value) {
      gamesService.unsubscribeFromGame(realtimeChannel.value);
    }

    // Subscribe to new channel
    realtimeChannel.value = gamesService.subscribeToGame(gameId, async (payload) => {
      console.log('Realtime update:', payload);
      // Refresh game data when changes occur
      await fetchGameById(gameId);
    });
  }

  /**
   * Unsubscribe from realtime updates
   */
  async function unsubscribeFromGame() {
    if (realtimeChannel.value) {
      await gamesService.unsubscribeFromGame(realtimeChannel.value);
      realtimeChannel.value = null;
    }
  }

  /**
   * Clear error
   */
  function clearError() {
    error.value = null;
  }

  /**
   * Clear current game
   */
  function clearCurrentGame() {
    currentGame.value = null;
  }

  return {
    // State
    games,
    currentGame,
    isLoading,
    error,
    
    // Getters
    openGames,
    confirmedGames,
    myGames,
    
    // Actions
    fetchGames,
    fetchNearbyGames,
    fetchGameById,
    createGame,
    joinGame,
    leaveGame,
    addGuest,
    subscribeToGame,
    unsubscribeFromGame,
    clearError,
    clearCurrentGame,
  };
});
