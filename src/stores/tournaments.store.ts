/**
 * Tournaments Store (Pinia)
 * 
 * Manages tournaments, teams, and prizes state and operations.
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Tournament, Team, TournamentPrize } from '@/types/models';
import * as tournamentsService from '@/services/tournaments.service';
import { useAuthStore } from './auth.store';

export const useTournamentsStore = defineStore('tournaments', () => {
  // State
  const tournaments = ref<Tournament[]>([]);
  const currentTournament = ref<Tournament | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const upcomingTournaments = computed(() => 
    tournaments.value.filter(t => t.status === 'upcoming')
  );

  const ongoingTournaments = computed(() => 
    tournaments.value.filter(t => t.status === 'ongoing')
  );

  const finishedTournaments = computed(() => 
    tournaments.value.filter(t => t.status === 'finished')
  );

  const myTournaments = computed(() => {
    const authStore = useAuthStore();
    if (!authStore.currentUser) return [];
    
    return tournaments.value.filter(tournament => 
      tournament.teams?.some(team => 
        team.members?.some(member => member.user_id === authStore.currentUser?.id)
      ) || tournament.organizer_id === authStore.currentUser?.id
    );
  });

  // Actions

  /**
   * Fetch all tournaments
   */
  async function fetchTournaments() {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await tournamentsService.getAllTournaments();
      
      if (fetchError) {
        error.value = fetchError;
        return;
      }

      if (data) {
        tournaments.value = data;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch tournaments';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Fetch upcoming tournaments
   */
  async function fetchUpcomingTournaments(sportType?: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await tournamentsService.getUpcomingTournaments(sportType);
      
      if (fetchError) {
        error.value = fetchError;
        return;
      }

      if (data) {
        tournaments.value = data;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch upcoming tournaments';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Fetch tournament by ID
   */
  async function fetchTournamentById(id: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await tournamentsService.getTournamentById(id);
      
      if (fetchError) {
        error.value = fetchError;
        return null;
      }

      if (data) {
        currentTournament.value = data;
        return data;
      }

      return null;
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch tournament';
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Create a new tournament (organization only)
   */
  async function createTournament(
    tournamentData: Omit<Tournament, 'id' | 'created_at' | 'status' | 'prizes' | 'teams'>,
    prizes: Omit<TournamentPrize, 'id' | 'tournament_id'>[]
  ) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: createError } = await tournamentsService.createTournament(
        tournamentData,
        prizes
      );
      
      if (createError) {
        error.value = createError;
        return null;
      }

      if (data) {
        tournaments.value.unshift(data);
        return data;
      }

      return null;
    } catch (e: any) {
      error.value = e.message || 'Failed to create tournament';
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Create a team for a tournament
   */
  async function createTeam(
    tournamentId: string,
    name: string,
    captainId: string,
    isComplete: boolean = false
  ) {
    error.value = null;

    try {
      const { data, error: createError } = await tournamentsService.createTeam(
        tournamentId,
        name,
        captainId,
        isComplete
      );
      
      if (createError) {
        error.value = createError;
        return null;
      }

      // Refresh tournament data
      await fetchTournamentById(tournamentId);
      return data;
    } catch (e: any) {
      error.value = e.message || 'Failed to create team';
      return null;
    }
  }

  /**
   * Add member to team
   */
  async function addTeamMember(teamId: string, userId: string, tournamentId: string) {
    error.value = null;

    try {
      const { error: addError } = await tournamentsService.addTeamMember(teamId, userId);
      
      if (addError) {
        error.value = addError;
        return false;
      }

      // Refresh tournament data
      await fetchTournamentById(tournamentId);
      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to add team member';
      return false;
    }
  }

  /**
   * Remove member from team
   */
  async function removeTeamMember(teamId: string, userId: string, tournamentId: string) {
    error.value = null;

    try {
      const { error: removeError } = await tournamentsService.removeTeamMember(teamId, userId);
      
      if (removeError) {
        error.value = removeError;
        return false;
      }

      // Refresh tournament data
      await fetchTournamentById(tournamentId);
      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to remove team member';
      return false;
    }
  }

  /**
   * Update team completion status
   */
  async function updateTeamStatus(teamId: string, isComplete: boolean, tournamentId: string) {
    error.value = null;

    try {
      const { error: updateError } = await tournamentsService.updateTeamStatus(teamId, isComplete);
      
      if (updateError) {
        error.value = updateError;
        return false;
      }

      // Refresh tournament data
      await fetchTournamentById(tournamentId);
      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to update team status';
      return false;
    }
  }

  /**
   * Update tournament status
   */
  async function updateTournamentStatus(
    tournamentId: string,
    status: 'upcoming' | 'ongoing' | 'finished'
  ) {
    error.value = null;

    try {
      const { error: updateError } = await tournamentsService.updateTournamentStatus(
        tournamentId,
        status
      );
      
      if (updateError) {
        error.value = updateError;
        return false;
      }

      // Update in list
      const tournament = tournaments.value.find(t => t.id === tournamentId);
      if (tournament) {
        tournament.status = status;
      }

      // Update current tournament
      if (currentTournament.value?.id === tournamentId) {
        currentTournament.value.status = status;
      }

      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to update tournament status';
      return false;
    }
  }

  /**
   * Clear error
   */
  function clearError() {
    error.value = null;
  }

  /**
   * Clear current tournament
   */
  function clearCurrentTournament() {
    currentTournament.value = null;
  }

  return {
    // State
    tournaments,
    currentTournament,
    isLoading,
    error,
    
    // Getters
    upcomingTournaments,
    ongoingTournaments,
    finishedTournaments,
    myTournaments,
    
    // Actions
    fetchTournaments,
    fetchUpcomingTournaments,
    fetchTournamentById,
    createTournament,
    createTeam,
    addTeamMember,
    removeTeamMember,
    updateTeamStatus,
    updateTournamentStatus,
    clearError,
    clearCurrentTournament,
  };
});
