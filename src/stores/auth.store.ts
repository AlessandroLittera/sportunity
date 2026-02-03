/**
 * Auth Store (Pinia)
 * 
 * Manages authentication state for BETA phase.
 * Uses localStorage for persistence (no Supabase Auth yet).
 * 
 * IMPORTANT: This is a simplified auth system for BETA.
 * The code is structured for easy migration to Supabase Auth in the future.
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User } from '@/types/models';
import { createUser, getUserByEmail, getUserByName } from '@/services/users.service';

const STORAGE_KEY = 'sportunity_user';

export const useAuthStore = defineStore('auth', () => {
  // State
  const currentUser = ref<User | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const isAuthenticated = computed(() => currentUser.value !== null);
  const isOrganization = computed(() => currentUser.value?.role === 'organization');
  const isParticipant = computed(() => currentUser.value?.role === 'participant');

  // Actions

  /**
   * Initialize auth state from localStorage
   * Also sets default sport filter if user has preferred_sport
   */
  function init() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        currentUser.value = JSON.parse(stored);
        
        // Set default sport filter from user preference
        if (currentUser.value?.preferred_sport) {
          // Import sport filter store dynamically to avoid circular dependency
          import('@/stores/sport-filter.store').then((module) => {
            const sportFilterStore = module.useSportFilterStore();
            sportFilterStore.setSport(currentUser.value!.preferred_sport as any);
          });
        }
      } catch (e) {
        console.error('Failed to parse stored user:', e);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }

  /**
   * Login (BETA: simplified)
   * Checks if user exists by name. Does NOT create user automatically.
   * In production, this will use Supabase Auth
   */
  async function login(firstName: string, lastName: string) {
    isLoading.value = true;
    error.value = null;

    try {
      // Check if user exists by first and last name
      const { data: user, error: fetchError } = await getUserByName(firstName, lastName);

      if (fetchError) {
        error.value = fetchError;
        return false;
      }

      if (!user) {
        error.value = 'Utente non trovato. Registrati per creare un nuovo account.';
        return false;
      }

      // User found - login successful
      currentUser.value = user;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      
      // Set sport filter to user's preferred sport
      if (user.preferred_sport) {
        import('@/stores/sport-filter.store').then((module) => {
          const sportFilterStore = module.useSportFilterStore();
          sportFilterStore.setSport(user.preferred_sport as any);
        });
      }
      
      return true;
    } catch (e: any) {
      error.value = e.message || 'Login failed';
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Signup (BETA: simplified)
   */
  async function signup(
    firstName: string,
    lastName: string,
    email: string,
    role: 'participant' | 'organization' = 'participant'
  ) {
    isLoading.value = true;
    error.value = null;

    try {
      const { data: user, error: createError } = await createUser(
        firstName,
        lastName,
        email,
        role
      );

      if (createError) {
        error.value = createError;
        return false;
      }

      if (user) {
        currentUser.value = user;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        return true;
      }

      return false;
    } catch (e: any) {
      error.value = e.message || 'Signup failed';
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Logout
   */
  function logout() {
    currentUser.value = null;
    localStorage.removeItem(STORAGE_KEY);
  }

  /**
   * Update current user data
   */
  function updateCurrentUser(updates: Partial<User>) {
    if (currentUser.value) {
      currentUser.value = { ...currentUser.value, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser.value));
    }
  }

  /**
   * Clear error
   */
  function clearError() {
    error.value = null;
  }

  return {
    // State
    currentUser,
    isLoading,
    error,
    
    // Getters
    isAuthenticated,
    isOrganization,
    isParticipant,
    
    // Actions
    init,
    login,
    signup,
    logout,
    updateCurrentUser,
    clearError,
  };
});
    
