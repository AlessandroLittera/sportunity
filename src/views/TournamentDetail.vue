<template>
  <v-container>
    <!-- Loading State -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
      </v-col>
    </v-row>

    <!-- Tournament Detail -->
    <div v-else-if="tournament">
      <!-- Back Button -->
      <v-btn prepend-icon="mdi-arrow-left" @click="$router.back()" class="mb-4">
        Indietro
      </v-btn>

      <!-- Tournament Header -->
      <v-row class="mb-6">
        <v-col cols="12">
          <v-card>
            <v-card-title class="d-flex align-center">
              <v-icon icon="mdi-trophy" class="mr-2" size="large"></v-icon>
              <span>{{ tournament.name }}</span>
              <v-spacer></v-spacer>
              <v-chip :color="getStatusColor(tournament.status)" variant="flat">
                {{ getStatusLabel(tournament.status) }}
              </v-chip>
            </v-card-title>
            <v-card-text>
              <v-row>
                <v-col cols="12" md="6">
                  <v-list>
                    <v-list-item prepend-icon="mdi-soccer">
                      <v-list-item-title>{{ tournament.sport_type }}</v-list-item-title>
                      <v-list-item-subtitle>Sport</v-list-item-subtitle>
                    </v-list-item>
                    <v-list-item prepend-icon="mdi-format-list-bulleted">
                      <v-list-item-title>{{ getTournamentTypeLabel(tournament.type) }}</v-list-item-title>
                      <v-list-item-subtitle>Tipo Torneo</v-list-item-subtitle>
                    </v-list-item>
                    <v-list-item prepend-icon="mdi-account-group">
                      <v-list-item-title>{{ tournament.teams?.length || 0 }} / {{ tournament.max_teams }} squadre</v-list-item-title>
                      <v-list-item-subtitle>Partecipanti</v-list-item-subtitle>
                    </v-list-item>
                    <v-list-item v-if="tournament.price_per_team" prepend-icon="mdi-currency-eur">
                      <v-list-item-title>€{{ tournament.price_per_team }}</v-list-item-title>
                      <v-list-item-subtitle>Quota per squadra</v-list-item-subtitle>
                    </v-list-item>
                    <v-list-item v-if="tournament.duration_hours" prepend-icon="mdi-clock-outline">
                      <v-list-item-title>{{ tournament.duration_hours }} ore</v-list-item-title>
                      <v-list-item-subtitle>Durata</v-list-item-subtitle>
                    </v-list-item>
                  </v-list>
                </v-col>
                <v-col cols="12" md="6">
                  <v-progress-linear
                    :model-value="((tournament.teams?.length || 0) / tournament.max_teams) * 100"
                    :color="getProgressColor(tournament)"
                    height="20"
                    rounded
                    class="mb-4"
                  >
                    <strong>{{ tournament.teams?.length || 0 }}/{{ tournament.max_teams }}</strong>
                  </v-progress-linear>
                </v-col>
              </v-row>
            </v-card-text>
            <v-card-actions v-if="authStore.isAuthenticated && tournament.status === 'upcoming'">
              <v-btn
                v-if="!isParticipating"
                color="primary"
                size="large"
                prepend-icon="mdi-account-multiple-plus"
                @click="showJoinDialog = true"
                :disabled="(tournament.teams?.length || 0) >= tournament.max_teams"
              >
                Crea/Unisciti a Squadra
              </v-btn>
              <v-btn
                v-else
                color="error"
                size="large"
                prepend-icon="mdi-account-minus"
                @click="handleLeaveTeam"
              >
                Abbandona Squadra
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>

      <!-- Prizes -->
      <v-row class="mb-6" v-if="tournament.prizes && tournament.prizes.length > 0">
        <v-col cols="12">
          <v-card>
            <v-card-title>
              <v-icon start>mdi-medal</v-icon>
              Premi
            </v-card-title>
            <v-card-text>
              <v-list>
                <v-list-item
                  v-for="prize in tournament.prizes"
                  :key="prize.id"
                >
                  <template v-slot:prepend>
                    <v-avatar :color="getPrizeColor(prize.position)">
                      <span class="text-white font-weight-bold">{{ prize.position }}°</span>
                    </v-avatar>
                  </template>
                  <v-list-item-title>{{ prize.description }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Teams List -->
      <v-row>
        <v-col cols="12">
          <v-card>
            <v-card-title>
              <v-icon start>mdi-shield-account</v-icon>
              Squadre Iscritte ({{ tournament.teams?.length || 0 }})
            </v-card-title>
            <v-card-text>
              <v-row v-if="tournament.teams && tournament.teams.length > 0">
                <v-col
                  v-for="team in tournament.teams"
                  :key="team.id"
                  cols="12"
                  md="6"
                >
                  <v-card variant="outlined" class="team-card">
                    <v-card-title class="d-flex align-center">
                      <v-icon start>mdi-shield</v-icon>
                      {{ team.name }}
                      <v-spacer></v-spacer>
                      <v-chip
                        v-if="team.is_complete"
                        color="success"
                        size="small"
                      >
                        Completa
                      </v-chip>
                      <v-chip
                        v-else
                        color="warning"
                        size="small"
                      >
                        In formazione
                      </v-chip>
                    </v-card-title>
                    <v-card-text>
                      <v-list density="compact">
                        <v-list-item
                          v-for="member in team.members"
                          :key="member.id"
                          @click="viewProfile(member.user_id)"
                          class="member-item"
                        >
                          <template v-slot:prepend>
                            <v-avatar size="32" color="primary">
                              <v-img v-if="member.user?.avatar_url" :src="member.user.avatar_url"></v-img>
                              <span v-else class="text-white text-caption">
                                {{ member.user?.first_name[0] }}{{ member.user?.last_name[0] }}
                              </span>
                            </v-avatar>
                          </template>
                          <v-list-item-title>
                            {{ member.user?.first_name }} {{ member.user?.last_name }}
                            <v-icon v-if="member.user_id === team.captain_id" size="small" color="warning" class="ml-1">
                              mdi-crown
                            </v-icon>
                          </v-list-item-title>
                          <template v-slot:append v-if="member.player_role">
                            <v-chip size="x-small" variant="outlined">
                              {{ getRoleLabel(member.player_role) }}
                            </v-chip>
                          </template>
                        </v-list-item>
                      </v-list>
                      <v-btn
                        v-if="!team.is_complete && tournament.status === 'upcoming'"
                        block
                        variant="outlined"
                        size="small"
                        class="mt-2"
                        @click="joinTeam(team.id)"
                      >
                        Unisciti a questa squadra
                      </v-btn>
                    </v-card-text>
                  </v-card>
                </v-col>
              </v-row>
              <div v-else class="text-center pa-8">
                <v-icon size="64" color="grey-lighten-1">mdi-shield-off</v-icon>
                <p class="text-grey mt-4">Nessuna squadra iscritta ancora</p>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <!-- Create/Join Team Dialog -->
    <v-dialog v-model="showJoinDialog" max-width="600">
      <v-card>
        <v-card-title>Partecipa al Torneo</v-card-title>
        <v-card-text>
          <v-tabs v-model="joinTab" class="mb-4">
            <v-tab value="create">Crea Nuova Squadra</v-tab>
            <v-tab value="join">Unisciti a Squadra</v-tab>
          </v-tabs>

          <v-window v-model="joinTab">
            <!-- Create Team Tab -->
            <v-window-item value="create">
              <v-form ref="createTeamForm">
                <v-text-field
                  v-model="newTeamName"
                  label="Nome Squadra"
                  prepend-icon="mdi-shield"
                  :rules="[v => !!v || 'Nome richiesto']"
                  required
                ></v-text-field>
                <v-select
                  v-model="selectedRole"
                  :items="playerRoles"
                  label="Il tuo ruolo"
                  prepend-icon="mdi-account-star"
                  :rules="[v => !!v || 'Ruolo richiesto']"
                  required
                ></v-select>
              </v-form>
            </v-window-item>

            <!-- Join Team Tab -->
            <v-window-item value="join">
              <v-select
                v-model="selectedTeamId"
                :items="availableTeams"
                item-title="name"
                item-value="id"
                label="Seleziona Squadra"
                prepend-icon="mdi-shield-account"
                :rules="[v => !!v || 'Squadra richiesta']"
              ></v-select>
              <v-select
                v-model="selectedRole"
                :items="playerRoles"
                label="Il tuo ruolo"
                prepend-icon="mdi-account-star"
                :rules="[v => !!v || 'Ruolo richiesto']"
                required
              ></v-select>
            </v-window-item>
          </v-window>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="showJoinDialog = false">Annulla</v-btn>
          <v-btn
            color="primary"
            @click="handleJoinTournament"
            :loading="joining"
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
import { getTournamentById, createTeam, joinTeamInTournament, leaveTeamInTournament } from '@/services/tournaments.service';
import type { Tournament, Team, PlayerRole } from '@/types/models';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const tournament = ref<Tournament | null>(null);
const loading = ref(false);
const showJoinDialog = ref(false);
const joining = ref(false);
const joinTab = ref('create');
const newTeamName = ref('');
const selectedTeamId = ref<string | null>(null);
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
  if (!authStore.currentUser || !tournament.value?.teams) return false;
  return tournament.value.teams.some(team =>
    team.members?.some(member => member.user_id === authStore.currentUser?.id)
  );
});

const availableTeams = computed(() => {
  if (!tournament.value?.teams) return [];
  return tournament.value.teams.filter(team => !team.is_complete);
});

const myTeam = computed(() => {
  if (!authStore.currentUser || !tournament.value?.teams) return null;
  return tournament.value.teams.find(team =>
    team.members?.some(member => member.user_id === authStore.currentUser?.id)
  );
});

onMounted(async () => {
  await loadTournament();
});

async function loadTournament() {
  loading.value = true;
  const tournamentId = route.params.id as string;

  const { data, error } = await getTournamentById(tournamentId);

  if (error) {
    showMessage(error, 'error');
  } else if (data) {
    tournament.value = data;
  }

  loading.value = false;
}

async function handleJoinTournament() {
  if (!authStore.currentUser || !tournament.value || !selectedRole.value) return;

  joining.value = true;

  try {
    if (joinTab.value === 'create') {
      // Create new team
      if (!newTeamName.value) {
        showMessage('Inserisci un nome per la squadra', 'error');
        return;
      }

      const { data: team, error } = await createTeam({
        tournament_id: tournament.value.id,
        name: newTeamName.value,
        captain_id: authStore.currentUser.id,
      });

      if (error) {
        showMessage(error, 'error');
      } else if (team) {
        // Join the newly created team
        await joinTeamInTournament(team.id, authStore.currentUser.id, selectedRole.value);
        showMessage('Squadra creata con successo!', 'success');
        showJoinDialog.value = false;
        await loadTournament();
      }
    } else {
      // Join existing team
      if (!selectedTeamId.value) {
        showMessage('Seleziona una squadra', 'error');
        return;
      }

      const { error } = await joinTeamInTournament(
        selectedTeamId.value,
        authStore.currentUser.id,
        selectedRole.value
      );

      if (error) {
        showMessage(error, 'error');
      } else {
        showMessage('Ti sei unito alla squadra!', 'success');
        showJoinDialog.value = false;
        await loadTournament();
      }
    }
  } finally {
    joining.value = false;
  }
}

async function joinTeam(teamId: string) {
  selectedTeamId.value = teamId;
  joinTab.value = 'join';
  showJoinDialog.value = true;
}

async function handleLeaveTeam() {
  if (!authStore.currentUser || !myTeam.value) return;

  const { error } = await leaveTeamInTournament(myTeam.value.id, authStore.currentUser.id);

  if (error) {
    showMessage(error, 'error');
  } else {
    showMessage('Hai abbandonato la squadra', 'info');
    await loadTournament();
  }
}

function viewProfile(userId: string) {
  router.push(`/profile/${userId}`);
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'upcoming': return 'primary';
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

function getTournamentTypeLabel(type: string): string {
  switch (type) {
    case 'elimination': return 'Eliminazione Diretta';
    case 'round-robin': return 'Girone all\'Italiana';
    default: return type;
  }
}

function getProgressColor(tournament: Tournament): string {
  const percentage = ((tournament.teams?.length || 0) / tournament.max_teams) * 100;
  if (percentage >= 100) return 'success';
  if (percentage >= 75) return 'warning';
  return 'primary';
}

function getPrizeColor(position: number): string {
  switch (position) {
    case 1: return 'yellow-darken-2';
    case 2: return 'grey';
    case 3: return 'orange-darken-2';
    default: return 'primary';
  }
}

function getRoleLabel(role: PlayerRole): string {
  const labels: Record<PlayerRole, string> = {
    portiere: 'P',
    difensore: 'D',
    centrocampista: 'C',
    attaccante: 'A',
  };
  return labels[role] || role;
}

function showMessage(text: string, color: string = 'success') {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
}
</script>

<style scoped>
.team-card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.team-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.member-item {
  cursor: pointer;
  transition: background-color 0.2s;
}

.member-item:hover {
  background-color: rgba(0, 0, 0, 0.05);
}
</style>
