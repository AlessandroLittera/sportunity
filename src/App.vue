<template>
  <v-app>
    <!-- App Bar -->
    <v-app-bar color="primary" prominent>
      <v-app-bar-nav-icon @click="drawer = !drawer"></v-app-bar-nav-icon>
      
      <v-toolbar-title>
        <router-link to="/" class="text-white text-decoration-none">
          <span class="font-weight-bold">Matchio</span>
        </router-link>
      </v-toolbar-title>

      <v-spacer></v-spacer>

      <!-- Sport Filter (visible on games, fields, tournaments pages) -->
      <v-menu v-if="showSportFilter">
        <template v-slot:activator="{ props }">
          <v-btn v-bind="props" variant="text" class="mr-2">
            <v-icon start>{{ sportFilterStore.sportIcon }}</v-icon>
            {{ sportFilterStore.sportLabel }}
            <v-icon end>mdi-chevron-down</v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item
            v-for="sport in AVAILABLE_SPORTS"
            :key="sport.value"
            @click="sportFilterStore.setSport(sport.value)"
            :active="sportFilterStore.selectedSport === sport.value"
          >
            <template v-slot:prepend>
              <v-icon>{{ sport.icon }}</v-icon>
            </template>
            <v-list-item-title>{{ sport.label }}</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>

      <!-- Notifications -->
      <v-btn icon @click="showNotifications = !showNotifications" v-if="authStore.isAuthenticated">
        <v-badge :content="notificationsStore.unreadCount" color="error" v-if="notificationsStore.unreadCount > 0">
          <v-icon>mdi-bell</v-icon>
        </v-badge>
        <v-icon v-else>mdi-bell-outline</v-icon>
      </v-btn>

      <!-- User Menu -->
      <v-menu v-if="authStore.isAuthenticated">
        <template v-slot:activator="{ props }">
          <v-btn icon v-bind="props">
            <v-icon>mdi-account-circle</v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item>
            <v-list-item-title>{{ authStore.currentUser?.first_name }} {{ authStore.currentUser?.last_name }}</v-list-item-title>
            <v-list-item-subtitle>{{ authStore.currentUser?.role }}</v-list-item-subtitle>
          </v-list-item>
          <v-divider></v-divider>
          <v-list-item @click="$router.push('/profile')">
            <v-list-item-title>
              <v-icon start>mdi-account</v-icon>
              Profilo
            </v-list-item-title>
          </v-list-item>
          <v-list-item @click="handleLogout">
            <v-list-item-title>
              <v-icon start>mdi-logout</v-icon>
              Esci
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>

      <v-btn v-else @click="$router.push('/login')" variant="text">
        Accedi
      </v-btn>
    </v-app-bar>

    <!-- Navigation Drawer -->
    <v-navigation-drawer v-model="drawer" temporary>
      <v-list>
        <v-list-item prepend-icon="mdi-home" title="Home" to="/"></v-list-item>
        
        <!-- Sport Selector -->
        <v-list-group>
          <template v-slot:activator="{ props }">
            <v-list-item
              v-bind="props"
              :prepend-icon="sportFilterStore.sportIcon"
              :title="sportFilterStore.sportLabel"
            ></v-list-item>
          </template>
          
          <v-list-item
            v-for="sport in AVAILABLE_SPORTS"
            :key="sport.value"
            @click="sportFilterStore.setSport(sport.value)"
            :prepend-icon="sport.icon"
            :title="sport.label"
            :active="sportFilterStore.selectedSport === sport.value"
          ></v-list-item>
        </v-list-group>

        <v-divider class="my-2"></v-divider>

        <!-- Content Type Selector -->
        <v-list-item prepend-icon="mdi-soccer" title="Partite" to="/games"></v-list-item>
        <v-list-item prepend-icon="mdi-trophy" title="Tornei" to="/tournaments"></v-list-item>
        <v-list-item prepend-icon="mdi-map-marker" title="Campi" to="/fields"></v-list-item>
        
        <v-divider class="my-2"></v-divider>
        
        <v-list-item v-if="authStore.isAuthenticated" prepend-icon="mdi-account" title="Profilo" to="/profile"></v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- Main Content -->
    <v-main>
      <router-view />
    </v-main>

    <!-- Bottom Navigation (Mobile) -->
    <v-bottom-navigation v-model="bottomNav" grow class="d-md-none">
      <v-btn value="home" to="/">
        <v-icon>mdi-home</v-icon>
        <span>Home</span>
      </v-btn>

      <v-btn value="games" to="/games">
        <v-icon>mdi-soccer</v-icon>
        <span>Partite</span>
      </v-btn>

      <v-btn value="tournaments" to="/tournaments">
        <v-icon>mdi-trophy</v-icon>
        <span>Tornei</span>
      </v-btn>

      <v-btn value="fields" to="/fields">
        <v-icon>mdi-map-marker</v-icon>
        <span>Campi</span>
      </v-btn>

      <v-btn value="profile" to="/profile" v-if="authStore.isAuthenticated">
        <v-icon>mdi-account</v-icon>
        <span>Profilo</span>
      </v-btn>
    </v-bottom-navigation>

    <!-- Notifications Drawer -->
    <v-navigation-drawer v-model="showNotifications" location="right" temporary width="400">
      <v-toolbar color="primary" dark>
        <v-toolbar-title>Notifiche</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn icon @click="notificationsStore.markAllAsRead()" v-if="notificationsStore.unreadCount > 0">
          <v-icon>mdi-check-all</v-icon>
        </v-btn>
      </v-toolbar>

      <v-list v-if="notificationsStore.notifications.length > 0">
        <v-list-item
          v-for="notification in notificationsStore.notifications"
          :key="notification.id"
          :class="{ 'bg-blue-lighten-5': !notification.read }"
          @click="notificationsStore.markAsRead(notification.id)"
        >
          <v-list-item-title>{{ notification.message }}</v-list-item-title>
          <v-list-item-subtitle>{{ formatDate(notification.created_at) }}</v-list-item-subtitle>
        </v-list-item>
      </v-list>

      <v-container v-else class="text-center pa-8">
        <v-icon size="64" color="grey-lighten-1">mdi-bell-off-outline</v-icon>
        <p class="text-grey mt-4">Nessuna notifica</p>
      </v-container>
    </v-navigation-drawer>

    <!-- Snackbar for messages -->
    <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="3000">
      {{ snackbarText }}
      <template v-slot:actions>
        <v-btn variant="text" @click="snackbar = false">Chiudi</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notifications.store';
import { useSportFilterStore, AVAILABLE_SPORTS } from '@/stores/sport-filter.store';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const notificationsStore = useNotificationsStore();
const sportFilterStore = useSportFilterStore();

const drawer = ref(false);
const bottomNav = ref('home');
const showNotifications = ref(false);
const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

// Show sport filter on specific pages
const showSportFilter = ref(false);

// Watch route changes to show/hide sport filter
watch(() => route.path, (newPath) => {
  showSportFilter.value = ['/games', '/fields', '/tournaments'].some(path => newPath.startsWith(path));
}, { immediate: true });

onMounted(() => {
  // Subscribe to notifications if authenticated
  if (authStore.isAuthenticated) {
    notificationsStore.fetchNotifications();
    notificationsStore.subscribeToNotifications();
    notificationsStore.requestNotificationPermission();
  }
});

onUnmounted(() => {
  // Unsubscribe from notifications
  notificationsStore.unsubscribeFromNotifications();
});

function handleLogout() {
  authStore.logout();
  notificationsStore.unsubscribeFromNotifications();
  notificationsStore.clearNotifications();
  router.push('/');
  showMessage('Logout effettuato con successo', 'success');
}

function showMessage(text: string, color: string = 'success') {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'Ora';
  if (minutes < 60) return `${minutes}m fa`;
  if (hours < 24) return `${hours}h fa`;
  if (days < 7) return `${days}g fa`;
  return date.toLocaleDateString('it-IT');
}
</script>

<style scoped>
.text-decoration-none {
  text-decoration: none;
}
</style>
