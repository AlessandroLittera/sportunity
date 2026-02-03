<template>
  <v-container fluid>
    <!-- Header -->
    <v-row class="mb-4">
      <v-col cols="12" md="8">
        <h1 class="text-h3 mb-2">Tornei {{ sportFilterStore.sportLabel }}</h1>
        <p class="text-subtitle-1 text-grey">
          Partecipa a tornei competitivi con la tua squadra
        </p>
      </v-col>
      <v-col cols="12" md="4" class="text-md-right">
        <v-btn
          v-if="authStore.isAuthenticated && authStore.isOrganization"
          color="primary"
          size="large"
          prepend-icon="mdi-plus"
          @click="showCreateDialog = true"
        >
          Crea Torneo
        </v-btn>
        <v-btn
          v-else-if="!authStore.isAuthenticated"
          color="primary"
          size="large"
          prepend-icon="mdi-login"
          @click="$router.push('/login')"
        >
          Accedi
        </v-btn>
      </v-col>
    </v-row>

    <!-- Filters -->
    <v-card class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-select
              v-model="statusFilter"
              :items="statusOptions"
              label="Stato"
              prepend-icon="mdi-filter"
              variant="outlined"
              density="comfortable"
            ></v-select>
          </v-col>
          <v-col cols="12" md="6">
            <v-select
              v-model="typeFilter"
              :items="typeOptions"
              label="Tipo"
              prepend-icon="mdi-tournament"
              variant="outlined"
              density="comfortable"
            ></v-select>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Loading State -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
        <p class="text-h6 mt-4">Caricamento tornei...</p>
      </v-col>
    </v-row>

    <!-- Error State -->
    <v-alert v-else-if="error" type="error" class="mb-6">
      {{ error }}
    </v-alert>

    <!-- Empty State -->
    <v-row v-else-if="filteredTournaments.length === 0">
      <v-col cols="12">
        <v-card class="text-center pa-12">
          <v-icon size="80" color="grey-lighten-1">mdi-trophy-outline</v-icon>
          <h3 class="text-h5 mt-4 mb-2">Nessun torneo trovato</h3>
          <p class="text-body-1 text-grey mb-6">
            Non ci sono tornei di {{ sportFilterStore.sportLabel }} disponibili al momento.
          </p>
          <v-btn
            v-if="authStore.isAuthenticated && authStore.isOrganization"
            color="primary"
            size="large"
            @click="showCreateDialog = true"
          >
            Crea il Primo Torneo
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <!-- Tournaments List -->
    <v-row v-else>
      <v-col
        v-for="tournament in filteredTournaments"
        :key="tournament.id"
        cols="12"
        md="6"
        lg="4"
      >
        <v-card hover @click="$router.push(`/tournaments/${tournament.id}`)">
          <v-card-title class="d-flex align-center">
            <v-icon :icon="sportFilterStore.sportIcon" class="mr-2"></v-icon>
            {{ tournament.name }}
          </v-card-title>

          <v-card-subtitle>
            <v-chip
              :color="getStatusColor(tournament.status)"
              size="small"
              variant="flat"
              class="mr-2"
            >
              {{ getStatusLabel(tournament.status) }}
            </v-chip>
            <v-chip
              size="small"
              variant="outlined"
            >
              {{ getTypeLabel(tournament.type) }}
            </v-chip>
          </v-card-subtitle>

          <v-card-text>
            <div class="mb-2">
              <v-icon size="small">mdi-account-group</v-icon>
              {{ getTeamsCount(tournament) }} / {{ tournament.max_teams }} squadre
            </div>

            <div v-if="tournament.price_per_team" class="mb-2">
              <v-icon size="small">mdi-currency-eur</v-icon>
              {{ tournament.price_per_team }}€ per squadra
            </div>

            <div v-if="tournament.duration_hours" class="mb-2">
              <v-icon size="small">mdi-clock-outline</v-icon>
              {{ tournament.duration_hours }} ore
            </div>

            <v-progress-linear
              :model-value="(getTeamsCount(tournament) / tournament.max_teams) * 100"
              :color="getProgressColor(tournament)"
              height="8"
              rounded
              class="mt-2"
            ></v-progress-linear>

            <!-- Prizes -->
            <div v-if="tournament.prizes && tournament.prizes.length > 0" class="mt-3">
              <v-divider class="mb-2"></v-divider>
              <div class="text-caption text-grey mb-1">Premi:</div>
              <v-chip
                v-for="prize in tournament.prizes.slice(0, 3)"
                :key="prize.id"
                size="x-small"
                class="mr-1 mb-1"
                variant="outlined"
              >
                {{ getPrizeIcon(prize.position) }} {{ prize.description }}
              </v-chip>
            </div>
          </v-card-text>

          <v-card-actions>
            <v-btn
              v-if="authStore.isAuthenticated && tournament.status === 'upcoming'"
              color="primary"
              variant="text"
              @click.stop="handleJoinTournament(tournament)"
              :disabled="getTeamsCount(tournament) >= tournament.max_teams"
            >
              Crea Squadra
            </v-btn>
            <v-btn
              v-else-if="!authStore.isAuthenticated"
              color="primary"
              variant="text"
              @click.stop="$router.push('/login')"
            >
              Accedi per Partecipare
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn icon="mdi-chevron-right" variant="text"></v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- Create Tournament Dialog -->
    <v-dialog v-model="showCreateDialog" max-width="600">
      <v-card>
        <v-card-title>Crea Nuovo Torneo</v-card-title>
        <v-card-text>
          <p class="text-body-2 text-grey mb-4">
            Funzionalità in sviluppo. Sarà possibile creare tornei con tipo (eliminazione/round-robin), numero squadre, premi e durata.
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
import { getAllTournaments } from '@/services/tournaments.service';
import type { Tournament } from '@/types/models';

const router = useRouter();
const authStore = useAuthStore();
const sportFilterStore = useSportFilterStore();

const tournaments = ref<Tournament[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const showCreateDialog = ref(false);

// Filters
const statusFilter = ref('all');
const typeFilter = ref('all');

const statusOptions = [
  { title: 'Tutti', value: 'all' },
  { title: 'In Arrivo', value: 'upcoming' },
  { title: 'In Corso', value: 'ongoing' },
  { title: 'Terminati', value: 'finished' },
];

const typeOptions = [
  { title: 'Tutti', value: 'all' },
  { title: 'Eliminazione', value: 'elimination' },
  { title: 'Round-Robin', value: 'round-robin' },
];

// Snackbar
const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

// Computed
const filteredTournaments = computed(() => {
  let filtered = tournaments.value;

  // Filter by sport
  filtered = filtered.filter(tournament => tournament.sport_type === sportFilterStore.selectedSport);

  // Filter by status
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(tournament => tournament.status === statusFilter.value);
  }

  // Filter by type
  if (typeFilter.value !== 'all') {
    filtered = filtered.filter(tournament => tournament.type === typeFilter.value);
  }

  return filtered;
});

// Methods
async function loadTournaments() {
  loading.value = true;
  error.value = null;

  const { data, error: err } = await getAllTournaments();

  if (err) {
    error.value = err;
  } else if (data) {
    tournaments.value = data;
  }

  loading.value = false;
}

function handleJoinTournament(tournament: Tournament) {
  if (!authStore.currentUser) return;
  
  // Navigate to tournament detail where user can create/join a team
  router.push(`/tournaments/${tournament.id}`);
}

function getTeamsCount(tournament: Tournament): number {
  return tournament.teams?.length || 0;
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'upcoming': return 'info';
    case 'ongoing': return 'warning';
    case 'finished': return 'success';
    default: return 'grey';
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'upcoming': return 'In Arrivo';
    case 'ongoing': return 'In Corso';
    case 'finished': return 'Terminato';
    default: return status;
  }
}

function getTypeLabel(type: string): string {
  switch (type) {
    case 'elimination': return 'Eliminazione';
    case 'round-robin': return 'Round-Robin';
    default: return type;
  }
}

function getProgressColor(tournament: Tournament): string {
  const percentage = (getTeamsCount(tournament) / tournament.max_teams) * 100;
  if (percentage >= 100) return 'success';
  if (percentage >= 75) return 'warning';
  return 'primary';
}

function getPrizeIcon(position: number): string {
  switch (position) {
    case 1: return '🥇';
    case 2: return '🥈';
    case 3: return '🥉';
    default: return '🏆';
  }
}

function showMessage(text: string, color: string = 'success') {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
}

// Lifecycle
onMounted(() => {
  loadTournaments();
});

// Watch sport filter changes
watch(() => sportFilterStore.selectedSport, () => {
  // Tournaments are already loaded, just filter them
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
