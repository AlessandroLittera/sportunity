/**
 * Games Service
 * 
 * Handles all database operations related to games/matches.
 * Includes realtime subscription support for join/leave events.
 * This service is used by the games Pinia store.
 */

import { supabase, handleSupabaseError } from './supabase';
import type { Game, GameParticipant, GameGuest } from '@/types/models';
import type { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Get all games with participants and field info
 */
export async function getAllGames(): Promise<{ data: Game[] | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('games')
      .select(`
        *,
        field:fields(*),
        participants:game_participants(*, user:users(*)),
        guests:game_guests(*)
      `)
      .order('starts_at', { ascending: true });

    if (error) throw error;

    return { data: data as Game[], error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get nearby games
 */
export async function getNearbyGames(
  lat: number,
  lng: number,
  maxDistanceKm: number = 50,
  sportType?: string,
  date?: string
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
      .eq('status', 'open')
      .order('starts_at', { ascending: true });

    if (sportType) {
      query = query.eq('sport_type', sportType);
    }

    if (date) {
      query = query.gte('starts_at', date);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Calculate distance and filter (client-side for now)
    const gamesWithDistance = (data as Game[]).map((game) => {
      if (game.location) {
        const distance = calculateDistance(
          lat,
          lng,
          game.location.lat,
          game.location.lng
        );
        return { ...game, distance } as Game & { distance: number };
      }
      return game as Game & { distance?: number };
    });

    const nearbyGames = gamesWithDistance
      .filter((game) => !(game as any).distance || (game as any).distance <= maxDistanceKm)
      .sort((a, b) => ((a as any).distance || 0) - ((b as any).distance || 0));

    return { data: nearbyGames, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get game by ID with all related data
 */
export async function getGameById(id: string): Promise<{ data: Game | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('games')
      .select(`
        *,
        field:fields(*),
        participants:game_participants(*, user:users(*)),
        guests:game_guests(*)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    return { data: data as Game, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Create a new game
 */
export async function createGame(game: Omit<Game, 'id' | 'created_at' | 'status'>): Promise<{ data: Game | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('games')
      .insert([{ ...game, status: 'open' }])
      .select()
      .single();

    if (error) throw error;

    return { data: data as Game, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Join a game as a participant
 * @param gameId - Game ID
 * @param userId - User ID
 * @param playerRole - Player role (only for calcio: portiere, difensore, centrocampista, attaccante)
 */
export async function joinGame(
  gameId: string, 
  userId: string,
  playerRole?: string | null
): Promise<{ error: string | null }> {
  try {
    // Add participant with optional player_role
    const { error: participantError } = await supabase
      .from('game_participants')
      .insert([{ 
        game_id: gameId, 
        user_id: userId,
        player_role: playerRole || null
      }]);

    if (participantError) throw participantError;

    // Check if game is now full and should be confirmed
    await checkAndConfirmGame(gameId);

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Leave a game
 */
export async function leaveGame(gameId: string, userId: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('game_participants')
      .delete()
      .eq('game_id', gameId)
      .eq('user_id', userId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Add a guest to a game
 */
export async function addGuest(
  gameId: string,
  firstName: string,
  lastName: string,
  invitedBy: string
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('game_guests')
      .insert([{
        game_id: gameId,
        first_name: firstName,
        last_name: lastName,
        invited_by: invitedBy,
      }]);

    if (error) throw error;

    // Check if game is now full
    await checkAndConfirmGame(gameId);

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Check if game is full and auto-confirm
 */
async function checkAndConfirmGame(gameId: string): Promise<void> {
  const { data: game } = await getGameById(gameId);
  
  if (game) {
    const totalPlayers = (game.participants?.length || 0) + (game.guests?.length || 0);
    
    if (totalPlayers >= game.max_players && game.status === 'open') {
      await supabase
        .from('games')
        .update({ status: 'confirmed' })
        .eq('id', gameId);
    }
  }
}

/**
 * Subscribe to realtime game updates
 * Returns a channel that must be unsubscribed when component unmounts
 */
export function subscribeToGame(gameId: string, callback: (payload: any) => void): RealtimeChannel {
  const channel = supabase
    .channel(`game:${gameId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'game_participants',
        filter: `game_id=eq.${gameId}`,
      },
      callback
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'game_guests',
        filter: `game_id=eq.${gameId}`,
      },
      callback
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'games',
        filter: `id=eq.${gameId}`,
      },
      callback
    )
    .subscribe();

  return channel;
}

/**
 * Unsubscribe from game updates
 */
export async function unsubscribeFromGame(channel: RealtimeChannel): Promise<void> {
  await supabase.removeChannel(channel);
}

/**
 * Helper: Calculate distance between two coordinates
 */
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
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
