/**
 * Main Entry Point for SportUnity Vue Application
 * 
 * Initializes Vue app with:
 * - Vuetify (UI framework)
 * - Pinia (state management)
 * - Vue Router (routing)
 */

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import vuetify from './plugins/vuetify';

// Import Leaflet CSS
import 'leaflet/dist/leaflet.css';

const app = createApp(App);
const pinia = createPinia();

// Install plugins in correct order
app.use(pinia);
app.use(router);
app.use(vuetify);

// Initialize auth store from localStorage AFTER pinia is installed
import { useAuthStore } from './stores/auth.store';
const authStore = useAuthStore();
authStore.init();

// Mount app
app.mount('#app');
