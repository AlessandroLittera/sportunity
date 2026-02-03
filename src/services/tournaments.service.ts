/**
 * Tournaments Service
 * 
 * Handles all database operations related to tournaments, teams, and prizes.
 * This service is used by the tournaments Pinia store.
 */

import { supabase, handleSupabaseError } from './supabase';
import type { Tournament, Team, TeamMember, TournamentPrize } from '@/types/models';

/**
 * Get all tournaments with teams and prizes
 */
export async function getAllTournaments(): Promise<{ data: Tournament[] | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('tournaments')
      .select(`
        *,
        prizes:tournament_prizes(*),
        teams:teams(*, members:team_members(*, user:users(*)))
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { data: data as Tournament[], error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get upcoming tournaments
 */
export async function getUpcomingTournaments(sportType?: string): Promise<{ data: Tournament[] | null; error: string | null }> {
  try {
    let query = supabase
      .from('tournaments')
      .select(`
        *,
        prizes:tournament_prizes(*),
        teams:teams(*, members:team_members(*, user:users(*)))
      `)
      .eq('status', 'upcoming')
      .order('created_at', { ascending: false });

    if (sportType) {
      query = query.eq('sport_type', sportType);
    }

    const { data, error } = await query;

    if (error) throw error;

    return { data: data as Tournament[], error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get tournament by ID with all related data
 */
export async function getTournamentById(id: string): Promise<{ data: Tournament | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('tournaments')
      .select(`
        *,
        prizes:tournament_prizes(*),
        teams:teams(*, members:team_members(*, user:users(*)))
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    return { data: data as Tournament, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Create a new tournament (organization only)
 */
export async function createTournament(
  tournament: Omit<Tournament, 'id' | 'created_at' | 'status' | 'prizes' | 'teams'>,
  prizes: Omit<TournamentPrize, 'id' | 'tournament_id'>[]
): Promise<{ data: Tournament | null; error: string | null }> {
  try {
    // Create tournament
    const { data: tournamentData, error: tournamentError } = await supabase
      .from('tournaments')
      .insert([{ ...tournament, status: 'upcoming' }])
      .select()
      .single();

    if (tournamentError) throw tournamentError;

    // Create prizes
    if (prizes.length > 0) {
      const prizesWithTournamentId = prizes.map((prize) => ({
        ...prize,
        tournament_id: tournamentData.id,
      }));

      const { error: prizesError } = await supabase
        .from('tournament_prizes')
        .insert(prizesWithTournamentId);

      if (prizesError) throw prizesError;
    }

    // Fetch complete tournament data
    return await getTournamentById(tournamentData.id);
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Create a team for a tournament
 */
export async function createTeam(teamData: {
  tournament_id: string;
  name: string;
  captain_id: string;
  is_complete?: boolean;
}): Promise<{ data: Team | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('teams')
      .insert([{
        tournament_id: teamData.tournament_id,
        name: teamData.name,
        captain_id: teamData.captain_id,
        is_complete: teamData.is_complete || false,
      }])
      .select()
      .single();

    if (error) throw error;

    return { data: data as Team, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Add a member to a team
 */
export async function addTeamMember(teamId: string, userId: string, playerRole?: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('team_members')
      .insert([{ team_id: teamId, user_id: userId, player_role: playerRole }]);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Join a team in a tournament
 */
export async function joinTeamInTournament(
  teamId: string,
  userId: string,
  playerRole?: string
): Promise<{ error: string | null }> {
  return addTeamMember(teamId, userId, playerRole);
}

/**
 * Leave a team in a tournament
 */
export async function leaveTeamInTournament(
  teamId: string,
  userId: string
): Promise<{ error: string | null }> {
  return removeTeamMember(teamId, userId);
}

/**
 * Remove a member from a team
 */
export async function removeTeamMember(teamId: string, userId: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('team_id', teamId)
      .eq('user_id', userId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Update team completion status
 */
export async function updateTeamStatus(teamId: string, isComplete: boolean): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('teams')
      .update({ is_complete: isComplete })
      .eq('id', teamId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Update tournament status
 */
export async function updateTournamentStatus(
  tournamentId: string,
  status: 'upcoming' | 'ongoing' | 'finished'
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('tournaments')
      .update({ status })
      .eq('id', tournamentId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}
