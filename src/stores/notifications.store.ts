/**
 * Notifications Store (Pinia)
 * 
 * Manages notifications state and operations.
 * Includes realtime subscription management.
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Notification } from '@/types/models';
import * as notificationsService from '@/services/notifications.service';
import { useAuthStore } from './auth.store';

export const useNotificationsStore = defineStore('notifications', () => {
  // State
  const notifications = ref<Notification[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const realtimeChannel = ref<any>(null);

  // Getters
  const unreadNotifications = computed(() => 
    notifications.value.filter(n => !n.read)
  );

  const unreadCount = computed(() => unreadNotifications.value.length);

  const readNotifications = computed(() => 
    notifications.value.filter(n => n.read)
  );

  // Actions

  /**
   * Fetch notifications for current user
   */
  async function fetchNotifications() {
    const authStore = useAuthStore();
    if (!authStore.currentUser) return;

    isLoading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await notificationsService.getUserNotifications(
        authStore.currentUser.id
      );
      
      if (fetchError) {
        error.value = fetchError;
        return;
      }

      if (data) {
        notifications.value = data;
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch notifications';
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Mark notification as read
   */
  async function markAsRead(notificationId: string) {
    error.value = null;

    try {
      const { error: markError } = await notificationsService.markAsRead(notificationId);
      
      if (markError) {
        error.value = markError;
        return false;
      }

      // Update in list
      const notification = notifications.value.find(n => n.id === notificationId);
      if (notification) {
        notification.read = true;
      }

      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to mark notification as read';
      return false;
    }
  }

  /**
   * Mark all notifications as read
   */
  async function markAllAsRead() {
    const authStore = useAuthStore();
    if (!authStore.currentUser) return false;

    error.value = null;

    try {
      const { error: markError } = await notificationsService.markAllAsRead(
        authStore.currentUser.id
      );
      
      if (markError) {
        error.value = markError;
        return false;
      }

      // Update all in list
      notifications.value.forEach(n => {
        n.read = true;
      });

      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to mark all notifications as read';
      return false;
    }
  }

  /**
   * Delete a notification
   */
  async function deleteNotification(notificationId: string) {
    error.value = null;

    try {
      const { error: deleteError } = await notificationsService.deleteNotification(notificationId);
      
      if (deleteError) {
        error.value = deleteError;
        return false;
      }

      // Remove from list
      notifications.value = notifications.value.filter(n => n.id !== notificationId);

      return true;
    } catch (e: any) {
      error.value = e.message || 'Failed to delete notification';
      return false;
    }
  }

  /**
   * Subscribe to realtime notifications
   */
  function subscribeToNotifications() {
    const authStore = useAuthStore();
    if (!authStore.currentUser) return;

    // Unsubscribe from previous channel if exists
    if (realtimeChannel.value) {
      notificationsService.unsubscribeFromNotifications(realtimeChannel.value);
    }

    // Subscribe to new channel
    realtimeChannel.value = notificationsService.subscribeToNotifications(
      authStore.currentUser.id,
      async (payload) => {
        console.log('New notification:', payload);
        
        // Add new notification to list
        if (payload.eventType === 'INSERT' && payload.new) {
          notifications.value.unshift(payload.new as Notification);
          
          // Show browser notification if permitted
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('SportUnity', {
              body: payload.new.message,
              icon: '/favicon.ico',
            });
          }
        }
      }
    );
  }

  /**
   * Unsubscribe from realtime notifications
   */
  async function unsubscribeFromNotifications() {
    if (realtimeChannel.value) {
      await notificationsService.unsubscribeFromNotifications(realtimeChannel.value);
      realtimeChannel.value = null;
    }
  }

  /**
   * Request browser notification permission
   */
  async function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  /**
   * Clear error
   */
  function clearError() {
    error.value = null;
  }

  /**
   * Clear all notifications
   */
  function clearNotifications() {
    notifications.value = [];
  }

  return {
    // State
    notifications,
    isLoading,
    error,
    
    // Getters
    unreadNotifications,
    unreadCount,
    readNotifications,
    
    // Actions
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    subscribeToNotifications,
    unsubscribeFromNotifications,
    requestNotificationPermission,
    clearError,
    clearNotifications,
  };
});
