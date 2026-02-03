<template>
  <v-container fluid>
    <!-- Header -->
    <v-row class="mb-4">
      <v-col cols="12" md="8">
        <h1 class="text-h3 mb-2">Partite {{ sportFilterStore.sportLabel }}</h1>
        <p class="text-subtitle-1 text-grey">
          Trova e unisciti a partite nella tua zona
        </p>
      </v-col>
      <v-col cols="12" md="4" class="text-md-right">
        <v-btn
          v-if="authStore.isAuthenticated"
          color="primary"
          size="large"
          prepend-icon="mdi-plus"
          @click="showCreateDialog = true"
        >
          Crea Partita
        </v-btn>
        <v-btn
          v-else
          color="primary"
          size="large"
          prepend-icon="mdi-login"
          @click="$router.push('/login')"
        >
          Accedi per Creare
        </v-btn>
      </v-col>
    </v-row>

    <!-- Filters -->
    <v-card class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="4">
            <v-select
              v-model="statusFilter"
              :items="statusOptions"
              label="Stato"
              prepend-icon="mdi-filter"
              variant="outlined"
              density="comfortable"
            ></v-select>
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="dateFilter"
              type="date"
              label="Data"
              prepend-icon="mdi-calendar"
              variant="outlined"
              density="comfortable"
              clearable
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="maxDistance"
              type="number"
              label="Distanza Max (km)"
              prepend-icon="mdi-map-marker-distance"
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Loading State -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
        <p class="text-h6 mt-4">Caricamento partite...</p>
      </v-col>
    </v-row>

    <!-- Error State -->
    <v-alert v-else-if="error" type="error" class="mb-6">
      {{ error }}
    </v-alert>

    <!-- Empty State -->
    <v-row v-else-if="filteredGames.length === 0">
      <v-col cols="12">
        <v-card class="text-center pa-12">
          <v-icon size="80" color="grey-lighten-1">mdi-soccer-field</v-icon>
          <h3 class="text-h5 mt-4 mb-2">Nessuna partita trovata</h3>
          <p class="text-body-1 text-grey mb-6">
            Non ci sono partite di {{ sportFilterStore.sportLabel }} disponibili al momento.
          </p>
          <v-btn
            v-if="authStore.isAuthenticated"
            color="primary"
            size="large"
            @click="showCreateDialog = true"
          >
            Crea la Prima Partita
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <!-- Games List -->
    <v-row v-else>
      <v-col
        v-for="game in filteredGames"
        :key="game.id"
        cols="12"
        md="6"
        lg="4"
      >
        <v-card hover @click="$router.push(`/games/${game.id}`)">
          <v-card-title class="d-flex align-center">
            <v-icon :icon="sportFilterStore.sportIcon" class="mr-2"></v-icon>
            {{ game.sport_type }}
            <v-spacer></v-spacer>
            <v-chip
              :color="getStatusColor(game.status)"
              size="small"
              variant="flat"
            >
              {{ getStatusLabel(game.status) }}
            </v-chip>
          </v-card-title>

          <v-card-subtitle v-if="game.field">
            <v-icon size="small">mdi-map-marker</v-icon>
            {{ game.field.name }}
          </v-card-subtitle>

          <v-card-text>
            <div class="mb-2">
              <v-icon size="small">mdi-clock-outline</v-icon>
              {{ formatDateTime(game.starts_at) }}
            </div>

            <div class="mb-2">
              <v-icon size="small">mdi-account-group</v-icon>
              {{ getCurrentPlayers(game) }} / {{ game.max_players }} giocatori
            </div>

            <v-progress-linear
              :model-value="(getCurrentPlayers(game) / game.max_players) * 100"
              :color="getProgressColor(game)"
              height="8"
              rounded
              class="mt-2"
            ></v-progress-linear>

            <div v-if="game.is_field_prebooked" class="mt-2">
              <v-chip size="small" color="success" variant="outlined">
                <v-icon start size="small">mdi-check-circle</v-icon>
                Campo Prenotato
              </v-chip>
            </div>
          </v-card-text>

          <v-card-actions>
            <v-btn
              v-if="authStore.isAuthenticated && game.status === 'open'"
              color="primary"
              variant="text"
              @click.stop="handleJoinGame(game)"
              :disabled="getCurrentPlayers(game) >= game.max_players"
            >
              Unisciti
            </v-btn>
            <v-btn
              v-else-if="!authStore.isAuthenticated"
              color="primary"
              variant="text"
              @click.stop="$router.push('/login')"
            >
              Accedi per Unirti
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn icon="mdi-chevron-right" variant="text"></v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- Create Game Dialog -->
    <v-dialog v-model="showCreateDialog" max-width="600">
      <v-card>
        <v-card-title>Crea Nuova Partita</v-card-title>
        <v-card-text>
          <p class="text-body-2 text-grey mb-4">
            Funzionalità in sviluppo. Sarà possibile creare partite selezionando campo, data, ora e numero massimo di giocatori.
          </p>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="showCreateDialog = false">Chiudi</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="3000">
      {{ snackbarText }}
      <template v-slot:actions>
        <v-btn variant="text" @click="snackbar = false">Chiudi</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useSportFilterStore } from '@/stores/sport-filter.store';
import { getAllGames, joinGame } from '@/services/games.service';
import type { Game } from '@/types/models';

const router = useRouter();
const authStore = useAuthStore();
const sportFilterStore = useSportFilterStore();

const games = ref<Game[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const showCreateDialog = ref(false);

// Filters
const statusFilter = ref('all');
const dateFilter = ref('');
const maxDistance = ref(50);

const statusOptions = [
  { title: 'Tutte', value: 'all' },
  { title: 'Aperte', value: 'open' },
  { title: 'Confermate', value: 'confirmed' },
  { title: 'Chiuse', value: 'closed' },
];

// Snackbar
const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

// Computed
const filteredGames = computed(() => {
  let filtered = games.value;

  // Filter by sport
  filtered = filtered.filter(game => game.sport_type === sportFilterStore.selectedSport);

  // Filter by status
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(game => game.status === statusFilter.value);
  }

  // Filter by date
  if (dateFilter.value) {
    const filterDate = new Date(dateFilter.value);
    filtered = filtered.filter(game => {
      const gameDate = new Date(game.starts_at);
      return gameDate.toDateString() === filterDate.toDateString();
    });
  }

  return filtered;
});

// Methods
async function loadGames() {
  loading.value = true;
  error.value = null;

  const { data, error: err } = await getAllGames();

  if (err) {
    error.value = err;
  } else if (data) {
    games.value = data;
  }

  loading.value = false;
}

async function handleJoinGame(game: Game) {
  if (!authStore.currentUser) return;

  const { error: err } = await joinGame(game.id, authStore.currentUser.id);

  if (err) {
    showMessage(err, 'error');
  } else {
    showMessage('Ti sei unito alla partita!', 'success');
    await loadGames(); // Reload to get updated data
  }
}

function getCurrentPlayers(game: Game): number {
  return (game.participants?.length || 0) + (game.guests?.length || 0);
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'open': return 'success';
    case 'confirmed': return 'primary';
    case 'closed': return 'grey';
    default: return 'grey';
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'open': return 'Aperta';
    case 'confirmed': return 'Confermata';
    case 'closed': return 'Chiusa';
    default: return status;
  }
}

function getProgressColor(game: Game): string {
  const percentage = (getCurrentPlayers(game) / game.max_players) * 100;
  if (percentage >= 100) return 'success';
  if (percentage >= 75) return 'warning';
  return 'primary';
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function showMessage(text: string, color: string = 'success') {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
}

// Lifecycle
onMounted(() => {
  loadGames();
});

// Watch sport filter changes
watch(() => sportFilterStore.selectedSport, () => {
  // Games are already loaded, just filter them
});
</script>

<style scoped>
.v-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.v-card:hover {
  transform: translateY(-4px);
}
</style>
