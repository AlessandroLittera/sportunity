<template>
  <v-bottom-sheet v-model="isOpen" max-width="800">
    <v-card v-if="field">
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-map-marker" class="mr-2"></v-icon>
        {{ field.name }}
        <v-spacer></v-spacer>
        <v-btn icon="mdi-close" variant="text" @click="close"></v-btn>
      </v-card-title>

      <v-card-text>
        <!-- Field Info -->
        <div class="mb-4">
          <p class="text-body-2 text-grey mb-2">
            <v-icon size="small" class="mr-1">mdi-map-marker</v-icon>
            {{ field.address }}
          </p>
          <p v-if="distance" class="text-body-2 text-grey mb-2">
            <v-icon size="small" class="mr-1">mdi-map-marker-distance</v-icon>
            {{ distance }} km da te
          </p>
          <div class="d-flex flex-wrap gap-2 mb-2">
            <v-chip
              v-for="sport in field.sports_supported"
              :key="sport"
              size="small"
              color="primary"
              variant="outlined"
            >
              {{ sport }}
            </v-chip>
          </div>
        </div>

        <!-- Tabs for Games/Tournaments -->
        <v-tabs v-model="activeTab" class="mb-4">
          <v-tab value="games">
            <v-icon start>mdi-soccer</v-icon>
            Partite ({{ games.length }})
          </v-tab>
          <v-tab value="tournaments">
            <v-icon start>mdi-trophy</v-icon>
            Tornei ({{ tournaments.length }})
          </v-tab>
        </v-tabs>

        <v-window v-model="activeTab">
          <!-- Games Tab -->
          <v-window-item value="games">
            <div v-if="games.length > 0" class="games-list">
              <v-card
                v-for="game in games"
                :key="game.id"
                variant="outlined"
                class="mb-3 game-card"
                @click="goToGame(game.id)"
              >
                <v-card-text>
                  <div class="d-flex align-center mb-2">
                    <v-icon :icon="getSportIcon(game.sport_type)" class="mr-2"></v-icon>
                    <span class="text-h6">{{ game.sport_type }}</span>
                    <v-spacer></v-spacer>
                    <v-chip :color="getStatusColor(game.status)" size="small">
                      {{ getStatusLabel(game.status) }}
                    </v-chip>
                  </div>
                  
                  <div class="text-body-2 mb-2">
                    <v-icon size="small" class="mr-1">mdi-clock-outline</v-icon>
                    {{ formatDateTime(game.starts_at) }}
                  </div>

                  <v-progress-linear
                    :model-value="(getCurrentPlayers(game) / game.max_players) * 100"
                    :color="getProgressColor(game)"
                    height="20"
                    rounded
                    class="mb-2"
                  >
                    <strong>{{ getCurrentPlayers(game) }}/{{ game.max_players }}</strong>
                  </v-progress-linear>

                  <v-btn
                    v-if="authStore.isAuthenticated && game.status === 'open'"
                    color="primary"
                    size="small"
                    block
                    :disabled="getCurrentPlayers(game) >= game.max_players"
                  >
                    Unisciti
                  </v-btn>
                </v-card-text>
              </v-card>
            </div>
            <div v-else class="text-center pa-8">
              <v-icon size="64" color="grey-lighten-1">mdi-soccer-field</v-icon>
              <p class="text-grey mt-4">Nessuna partita disponibile</p>
            </div>
          </v-window-item>

          <!-- Tournaments Tab -->
          <v-window-item value="tournaments">
            <div v-if="tournaments.length > 0" class="tournaments-list">
              <v-card
                v-for="tournament in tournaments"
                :key="tournament.id"
                variant="outlined"
                class="mb-3 tournament-card"
                @click="goToTournament(tournament.id)"
              >
                <v-card-text>
                  <div class="d-flex align-center mb-2">
                    <v-icon icon="mdi-trophy" class="mr-2"></v-icon>
                    <span class="text-h6">{{ tournament.name }}</span>
                    <v-spacer></v-spacer>
                    <v-chip :color="getTournamentStatusColor(tournament.status)" size="small">
                      {{ getTournamentStatusLabel(tournament.status) }}
                    </v-chip>
                  </div>

                  <div class="text-body-2 mb-2">
                    <v-icon size="small" class="mr-1">mdi-soccer</v-icon>
                    {{ tournament.sport_type }}
                  </div>

                  <div class="text-body-2 mb-2">
                    <v-icon size="small" class="mr-1">mdi-account-group</v-icon>
                    {{ tournament.teams?.length || 0 }} / {{ tournament.max_teams }} squadre
                  </div>

                  <div v-if="tournament.price_per_team" class="text-body-2 mb-2">
                    <v-icon size="small" class="mr-1">mdi-currency-eur</v-icon>
                    €{{ tournament.price_per_team }} per squadra
                  </div>

                  <v-btn
                    v-if="authStore.isAuthenticated && tournament.status === 'upcoming'"
                    color="primary"
                    size="small"
                    block
                  >
                    Partecipa
                  </v-btn>
                </v-card-text>
              </v-card>
            </div>
            <div v-else class="text-center pa-8">
              <v-icon size="64" color="grey-lighten-1">mdi-trophy-outline</v-icon>
              <p class="text-grey mt-4">Nessun torneo disponibile</p>
            </div>
          </v-window-item>
        </v-window>
      </v-card-text>
    </v-card>
  </v-bottom-sheet>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import type { Field, Game, Tournament } from '@/types/models';

interface Props {
  modelValue: boolean;
  field: Field | null;
  games?: Game[];
  tournaments?: Tournament[];
  distance?: number | null;
}

const props = withDefaults(defineProps<Props>(), {
  games: () => [],
  tournaments: () => [],
  distance: null,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const router = useRouter();
const authStore = useAuthStore();

const activeTab = ref('games');

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

function close() {
  isOpen.value = false;
}

function goToGame(gameId: string) {
  router.push(`/games/${gameId}`);
  close();
}

function goToTournament(tournamentId: string) {
  router.push(`/tournaments/${tournamentId}`);
  close();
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

function getTournamentStatusColor(status: string): string {
  switch (status) {
    case 'upcoming': return 'primary';
    case 'ongoing': return 'warning';
    case 'finished': return 'success';
    default: return 'grey';
  }
}

function getTournamentStatusLabel(status: string): string {
  switch (status) {
    case 'upcoming': return 'In Arrivo';
    case 'ongoing': return 'In Corso';
    case 'finished': return 'Terminato';
    default: return status;
  }
}

function getProgressColor(game: Game): string {
  const percentage = (getCurrentPlayers(game) / game.max_players) * 100;
  if (percentage >= 100) return 'success';
  if (percentage >= 75) return 'warning';
  return 'primary';
}

function getSportIcon(sport: string): string {
  const icons: Record<string, string> = {
    calcio: 'mdi-soccer',
    basket: 'mdi-basketball',
    tennis: 'mdi-tennis-ball',
    padel: 'mdi-tennis',
    pallavolo: 'mdi-volleyball',
    beach_volley: 'mdi-beach',
  };
  return icons[sport] || 'mdi-soccer';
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
</script>

<style scoped>
.game-card,
.tournament-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.game-card:hover,
.tournament-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.games-list,
.tournaments-list {
  max-height: 400px;
  overflow-y: auto;
}
</style>
