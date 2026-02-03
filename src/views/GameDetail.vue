<template>
  <v-container>
    <!-- Loading State -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
      </v-col>
    </v-row>

    <!-- Game Detail -->
    <div v-else-if="game">
      <!-- Back Button -->
      <v-btn prepend-icon="mdi-arrow-left" @click="$router.back()" class="mb-4">
        Indietro
      </v-btn>

      <!-- Game Header -->
      <v-row class="mb-6">
        <v-col cols="12">
          <v-card>
            <v-card-title class="d-flex align-center">
              <v-icon :icon="getSportIcon(game.sport_type)" class="mr-2" size="large"></v-icon>
              <span>Partita di {{ game.sport_type }}</span>
              <v-spacer></v-spacer>
              <v-chip :color="getStatusColor(game.status)" variant="flat">
                {{ getStatusLabel(game.status) }}
              </v-chip>
            </v-card-title>
            <v-card-text>
              <v-row>
                <v-col cols="12" md="6">
                  <v-list>
                    <v-list-item prepend-icon="mdi-clock-outline">
                      <v-list-item-title>{{ formatDateTime(game.starts_at) }}</v-list-item-title>
                      <v-list-item-subtitle>Data e Ora</v-list-item-subtitle>
                    </v-list-item>
                    <v-list-item prepend-icon="mdi-account-group">
                      <v-list-item-title>{{ getCurrentPlayers(game) }} / {{ game.max_players }} giocatori</v-list-item-title>
                      <v-list-item-subtitle>Partecipanti</v-list-item-subtitle>
                    </v-list-item>
                    <v-list-item v-if="game.field" prepend-icon="mdi-map-marker">
                      <v-list-item-title>{{ game.field.name }}</v-list-item-title>
                      <v-list-item-subtitle>{{ game.field.address }}</v-list-item-subtitle>
                    </v-list-item>
                  </v-list>
                </v-col>
                <v-col cols="12" md="6">
                  <v-progress-linear
                    :model-value="(getCurrentPlayers(game) / game.max_players) * 100"
                    :color="getProgressColor(game)"
                    height="20"
                    rounded
                    class="mb-4"
                  >
                    <strong>{{ getCurrentPlayers(game) }}/{{ game.max_players }}</strong>
                  </v-progress-linear>
                  
                  <v-chip v-if="game.is_field_prebooked" color="success" class="mr-2">
                    <v-icon start>mdi-check-circle</v-icon>
                    Campo Prenotato
                  </v-chip>
                </v-col>
              </v-row>
            </v-card-text>
            <v-card-actions v-if="authStore.isAuthenticated && game.status === 'open'">
              <v-btn
                v-if="!isParticipating"
                color="primary"
                size="large"
                prepend-icon="mdi-account-plus"
                @click="showJoinDialog = true"
                :disabled="getCurrentPlayers(game) >= game.max_players"
              >
                Unisciti alla Partita
              </v-btn>
              <v-btn
                v-else
                color="error"
                size="large"
                prepend-icon="mdi-account-minus"
                @click="handleLeaveGame"
              >
                Abbandona Partita
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>

      <!-- Participants List -->
      <v-row>
        <v-col cols="12">
          <v-card>
            <v-card-title>
              <v-icon start>mdi-account-group</v-icon>
              Partecipanti ({{ game.participants?.length || 0 }})
            </v-card-title>
            <v-card-text>
              <v-list v-if="game.participants && game.participants.length > 0">
                <v-list-item
                  v-for="participant in game.participants"
                  :key="participant.id"
                  @click="viewProfile(participant.user_id)"
                  class="participant-item"
                >
                  <template v-slot:prepend>
                    <v-avatar color="primary">
                      <v-img v-if="participant.user?.avatar_url" :src="participant.user.avatar_url"></v-img>
                      <span v-else class="text-white">
                        {{ participant.user?.first_name[0] }}{{ participant.user?.last_name[0] }}
                      </span>
                    </v-avatar>
                  </template>

                  <v-list-item-title>
                    {{ participant.user?.first_name }} {{ participant.user?.last_name }}
                  </v-list-item-title>
                  
                  <v-list-item-subtitle>
                    <v-rating
                      :model-value="participant.user?.rating || 0"
                      density="compact"
                      size="small"
                      readonly
                      half-increments
                    ></v-rating>
                    <span class="ml-2">{{ (participant.user?.rating || 0).toFixed(1) }} / 5.0</span>
                  </v-list-item-subtitle>

                  <template v-slot:append v-if="participant.player_role">
                    <v-chip size="small" color="primary" variant="outlined">
                      {{ getRoleLabel(participant.player_role) }}
                    </v-chip>
                  </template>
                </v-list-item>
              </v-list>
              <div v-else class="text-center pa-8">
                <v-icon size="64" color="grey-lighten-1">mdi-account-off</v-icon>
                <p class="text-grey mt-4">Nessun partecipante ancora</p>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Guests List -->
      <v-row v-if="game.guests && game.guests.length > 0" class="mt-4">
        <v-col cols="12">
          <v-card>
            <v-card-title>
              <v-icon start>mdi-account-multiple</v-icon>
              Ospiti ({{ game.guests.length }})
            </v-card-title>
            <v-card-text>
              <v-list>
                <v-list-item v-for="guest in game.guests" :key="guest.id">
                  <template v-slot:prepend>
                    <v-avatar color="secondary">
                      <span class="text-white">{{ guest.first_name[0] }}{{ guest.last_name[0] }}</span>
                    </v-avatar>
                  </template>
                  <v-list-item-title>{{ guest.first_name }} {{ guest.last_name }}</v-list-item-title>
                  <v-list-item-subtitle>Ospite</v-list-item-subtitle>
                </v-list-item>
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <!-- Join Game Dialog -->
    <v-dialog v-model="showJoinDialog" max-width="500">
      <v-card>
        <v-card-title>Unisciti alla Partita</v-card-title>
        <v-card-text>
          <!-- Show role selector ONLY for calcio -->
          <div v-if="game && game.sport_type === 'calcio'">
            <p class="mb-4">Seleziona il tuo ruolo:</p>
            <v-select
              v-model="selectedRole"
              :items="playerRoles"
              label="Ruolo"
              prepend-icon="mdi-account-star"
              :rules="[v => !!v || 'Ruolo richiesto per calcio']"
              required
            ></v-select>
          </div>
          <div v-else>
            <p class="text-grey">Conferma la tua partecipazione alla partita.</p>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="showJoinDialog = false">Annulla</v-btn>
          <v-btn 
            color="primary" 
            @click="handleJoinGame" 
            :loading="joining"
            :disabled="game?.sport_type === 'calcio' && !selectedRole"
          >
            Conferma
          </v-btn>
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
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { getGameById, joinGame, leaveGame } from '@/services/games.service';
import type { Game, PlayerRole } from '@/types/models';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const game = ref<Game | null>(null);
const loading = ref(false);
const showJoinDialog = ref(false);
const joining = ref(false);
const selectedRole = ref<PlayerRole | null>(null);

const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

const playerRoles = [
  { title: 'Portiere', value: 'portiere' },
  { title: 'Difensore', value: 'difensore' },
  { title: 'Centrocampista', value: 'centrocampista' },
  { title: 'Attaccante', value: 'attaccante' },
];

const isParticipating = computed(() => {
  if (!authStore.currentUser || !game.value?.participants) return false;
  return game.value.participants.some(p => p.user_id === authStore.currentUser?.id);
});

onMounted(async () => {
  await loadGame();
});

async function loadGame() {
  loading.value = true;
  const gameId = route.params.id as string;

  const { data, error } = await getGameById(gameId);

  if (error) {
    showMessage(error, 'error');
  } else if (data) {
    game.value = data;
  }

  loading.value = false;
}

async function handleJoinGame() {
  if (!authStore.currentUser || !game.value) return;

  // Validate role for calcio
  if (game.value.sport_type === 'calcio' && !selectedRole.value) {
    showMessage('Seleziona un ruolo per partecipare', 'error');
    return;
  }

  joining.value = true;

  // Pass player_role only for calcio, null for other sports
  const playerRole = game.value.sport_type === 'calcio' ? selectedRole.value : null;

  const { error } = await joinGame(
    game.value.id, 
    authStore.currentUser.id,
    playerRole
  );

  if (error) {
    showMessage(error, 'error');
  } else {
    showMessage('Ti sei unito alla partita!', 'success');
    showJoinDialog.value = false;
    selectedRole.value = null; // Reset role selection
    await loadGame();
  }

  joining.value = false;
}

async function handleLeaveGame() {
  if (!authStore.currentUser || !game.value) return;

  const { error } = await leaveGame(game.value.id, authStore.currentUser.id);

  if (error) {
    showMessage(error, 'error');
  } else {
    showMessage('Hai abbandonato la partita', 'info');
    await loadGame();
  }
}

function viewProfile(userId: string) {
  router.push(`/profile/${userId}`);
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

function getRoleLabel(role: PlayerRole): string {
  const labels: Record<PlayerRole, string> = {
    portiere: 'Portiere',
    difensore: 'Difensore',
    centrocampista: 'Centrocampista',
    attaccante: 'Attaccante',
  };
  return labels[role] || role;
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
</script>

<style scoped>
.participant-item {
  cursor: pointer;
  transition: background-color 0.2s;
}

.participant-item:hover {
  background-color: rgba(0, 0, 0, 0.05);
}
</style>
