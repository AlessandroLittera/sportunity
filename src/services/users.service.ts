/**
 * Users Service
 * 
 * Handles all database operations related to users, including:
 * - User CRUD operations
 * - Voting/rating system
 * - XP and level progression
 * - User statistics
 * 
 * This service is used by the users Pinia store.
 */

import { supabase, handleSupabaseError } from './supabase';
import type { User, Vote } from '@/types/models';

/**
 * Get user by ID
 */
export async function getUserById(id: string): Promise<{ data: User | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    return { data: data as User, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string): Promise<{ data: User | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error) throw error;

    return { data: data as User, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get user by first and last name
 */
export async function getUserByName(firstName: string, lastName: string): Promise<{ data: User | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('first_name', firstName)
      .eq('last_name', lastName)
      .maybeSingle();

    if (error) throw error;

    return { data: data as User | null, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Create a new user (BETA: simplified registration)
 */
export async function createUser(
  firstName: string,
  lastName: string,
  email?: string,
  role: 'participant' | 'organization' = 'participant'
): Promise<{ data: User | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([{
        first_name: firstName,
        last_name: lastName,
        email,
        role,
        favorite_sports: [],
        favorite_fields: [],
        xp: 0,
        level: 1,
        rating: 0,
        games_played: 0,
      }])
      .select()
      .single();

    if (error) throw error;

    return { data: data as User, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Update user profile
 */
export async function updateUser(id: string, updates: Partial<User>): Promise<{ data: User | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return { data: data as User, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Vote for a player after a game
 * Can only vote 1 hour after game starts
 */
export async function voteForPlayer(
  gameId: string,
  voterId: string,
  voteeId: string,
  score: number,
  comment?: string
): Promise<{ error: string | null }> {
  try {
    // Validate score
    if (score < 1 || score > 5) {
      return { error: 'Score must be between 1 and 5' };
    }

    // Insert vote
    const { error: voteError } = await supabase
      .from('votes')
      .insert([{
        game_id: gameId,
        voter_id: voterId,
        votee_id: voteeId,
        score,
        comment,
      }]);

    if (voteError) throw voteError;

    // Update votee's rating and XP
    await updatePlayerStats(voteeId);

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Get votes received by a user
 */
export async function getVotesForUser(userId: string): Promise<{ data: Vote[] | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('votes')
      .select('*')
      .eq('votee_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { data: data as Vote[], error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Update player statistics (rating, XP, level)
 * Called after receiving a vote
 */
async function updatePlayerStats(userId: string): Promise<void> {
  try {
    // Get all votes for this user
    const { data: votes } = await getVotesForUser(userId);
    
    if (!votes || votes.length === 0) return;

    // Calculate average rating
    const totalScore = votes.reduce((sum, vote) => sum + vote.score, 0);
    const avgRating = totalScore / votes.length;

    // Calculate XP (10 XP per vote, bonus for high ratings)
    const xp = votes.length * 10 + Math.floor(avgRating * 5);

    // Calculate level (every 100 XP = 1 level)
    const level = Math.floor(xp / 100) + 1;

    // Get games played count
    const { count: gamesPlayed } = await supabase
      .from('game_participants')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Update user
    await supabase
      .from('users')
      .update({
        rating: Number(avgRating.toFixed(2)),
        xp,
        level,
        games_played: gamesPlayed || 0,
      })
      .eq('id', userId);
  } catch (error) {
    console.error('Error updating player stats:', error);
  }
}

/**
 * Get user's game history
 */
export async function getUserGameHistory(userId: string): Promise<{ data: any[] | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('game_participants')
      .select(`
        *,
        game:games(*, field:fields(*))
      `)
      .eq('user_id', userId)
      .order('joined_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get user's tournament history
 */
export async function getUserTournamentHistory(userId: string): Promise<{ data: any[] | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('team_members')
      .select(`
        *,
        team:teams(*, tournament:tournaments(*))
      `)
      .eq('user_id', userId)
      .order('joined_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Add sport to favorites
 */
export async function addFavoriteSport(userId: string, sport: string): Promise<{ error: string | null }> {
  try {
    const { data: user } = await getUserById(userId);
    if (!user) return { error: 'User not found' };

    const favoriteSports = [...user.favorite_sports, sport];

    await updateUser(userId, { favorite_sports: favoriteSports });

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Add field to favorites
 */
export async function addFavoriteField(userId: string, fieldId: string): Promise<{ error: string | null }> {
  try {
    const { data: user } = await getUserById(userId);
    if (!user) return { error: 'User not found' };

    const favoriteFields = [...user.favorite_fields, fieldId];

    await updateUser(userId, { favorite_fields: favoriteFields });

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}
