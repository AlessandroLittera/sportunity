/**
 * Notifications Service
 * 
 * Handles all database operations related to notifications.
 * Includes realtime subscription support for instant notification delivery.
 * This service is used by the notifications Pinia store.
 */

import { supabase, handleSupabaseError } from './supabase';
import type { Notification, NotificationType } from '@/types/models';
import type { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Get all notifications for a user
 */
export async function getUserNotifications(userId: string): Promise<{ data: Notification[] | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { data: data as Notification[], error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Get unread notifications count
 */
export async function getUnreadCount(userId: string): Promise<{ count: number; error: string | null }> {
  try {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) throw error;

    return { count: count || 0, error: null };
  } catch (error) {
    return { count: 0, error: handleSupabaseError(error) };
  }
}

/**
 * Create a notification
 */
export async function createNotification(
  userId: string,
  type: NotificationType,
  message: string,
  entityId?: string
): Promise<{ data: Notification | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert([{
        user_id: userId,
        type,
        message,
        entity_id: entityId,
        read: false,
      }])
      .select()
      .single();

    if (error) throw error;

    return { data: data as Notification, error: null };
  } catch (error) {
    return { data: null, error: handleSupabaseError(error) };
  }
}

/**
 * Mark notification as read
 */
export async function markAsRead(notificationId: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllAsRead(userId: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Delete a notification
 */
export async function deleteNotification(notificationId: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    return { error: handleSupabaseError(error) };
  }
}

/**
 * Subscribe to realtime notifications for a user
 * Returns a channel that must be unsubscribed when component unmounts
 */
export function subscribeToNotifications(userId: string, callback: (payload: any) => void): RealtimeChannel {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();

  return channel;
}

/**
 * Unsubscribe from notifications
 */
export async function unsubscribeFromNotifications(channel: RealtimeChannel): Promise<void> {
  await supabase.removeChannel(channel);
}

/**
 * Helper functions to create specific notification types
 */

export async function notifyGameJoin(userId: string, gameId: string, playerName: string): Promise<void> {
  await createNotification(
    userId,
    'join',
    `${playerName} si è unito alla tua partita`,
    gameId
  );
}

export async function notifyGameConfirmed(userId: string, gameId: string): Promise<void> {
  await createNotification(
    userId,
    'game_confirmed',
    'La tua partita è stata confermata! Tutti i posti sono occupati.',
    gameId
  );
}

export async function notifyTournamentStart(userId: string, tournamentId: string, tournamentName: string): Promise<void> {
  await createNotification(
    userId,
    'tournament_start',
    `Il torneo "${tournamentName}" sta per iniziare!`,
    tournamentId
  );
}

export async function notifyPrizeAwarded(userId: string, tournamentId: string, position: number): Promise<void> {
  const medals = ['🥇', '🥈', '🥉'];
  const medal = medals[position - 1] || '🏆';
  
  await createNotification(
    userId,
    'prize',
    `Congratulazioni! Hai vinto il ${medal} posto nel torneo!`,
    tournamentId
  );
}

export async function notifyGameInvite(userId: string, gameId: string, inviterName: string): Promise<void> {
  await createNotification(
    userId,
    'invite',
    `${inviterName} ti ha invitato a una partita`,
    gameId
  );
}
