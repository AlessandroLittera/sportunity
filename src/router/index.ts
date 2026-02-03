/**
 * Vue Router Configuration
 * 
 * Defines all routes for the SportUnity application.
 * Mobile-first, app-like navigation structure.
 */

import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/Home.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Login.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/games',
      name: 'games',
      component: () => import('@/views/Games.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/games/:id',
      name: 'game-detail',
      component: () => import('@/views/GameDetail.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/fields',
      name: 'fields',
      component: () => import('@/views/Fields.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/fields/:id',
      name: 'field-detail',
      component: () => import('@/views/FieldDetail.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/tournaments',
      name: 'tournaments',
      component: () => import('@/views/Tournaments.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/tournaments/:id',
      name: 'tournament-detail',
      component: () => import('@/views/TournamentDetail.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/Profile.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/profile/:id',
      name: 'user-profile',
      component: () => import('@/views/Profile.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFound.vue'),
    },
  ],
});

/**
 * Navigation guard for authentication
 * Redirects to login if route requires auth and user is not authenticated
 */
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } });
  } else {
    next();
  }
});

export default router;
