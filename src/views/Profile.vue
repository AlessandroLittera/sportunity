<template>
  <v-container>
    <!-- Loading State -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
      </v-col>
    </v-row>

    <!-- Profile Content -->
    <div v-else-if="user">
      <!-- Profile Header -->
      <v-row class="mb-6">
        <v-col cols="12">
          <v-card>
            <v-card-text class="pa-6">
              <v-row align="center">
                <v-col cols="auto">
                  <v-avatar size="120" color="primary">
                    <v-img v-if="user.avatar_url" :src="user.avatar_url"></v-img>
                    <span v-else class="text-h3 text-white">
                      {{ user.first_name[0] }}{{ user.last_name[0] }}
                    </span>
                  </v-avatar>
                </v-col>
                <v-col>
                  <h1 class="text-h3 mb-2">{{ user.first_name }} {{ user.last_name }}</h1>
                  <p class="text-h6 text-grey mb-2">@{{ user.username || 'username' }}</p>
                  <v-chip :color="user.role === 'organization' ? 'secondary' : 'primary'" class="mr-2">
                    {{ user.role === 'organization' ? 'Organizzazione' : 'Partecipante' }}
                  </v-chip>
                  <v-chip color="success">
                    <v-icon start>mdi-star</v-icon>
                    Livello {{ user.level }}
                  </v-chip>
                </v-col>
                <v-col cols="auto" v-if="isOwnProfile">
                  <v-btn color="primary" prepend-icon="mdi-pencil" @click="editDialog = true">
                    Modifica Profilo
                  </v-btn>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Stats Cards -->
      <v-row class="mb-6">
        <v-col cols="12" md="3">
          <v-card>
            <v-card-text class="text-center">
              <v-icon size="48" color="primary">mdi-soccer</v-icon>
              <h3 class="text-h4 mt-2">{{ user.games_played }}</h3>
              <p class="text-grey">Partite Giocate</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="3">
          <v-card>
            <v-card-text class="text-center">
              <v-icon size="48" color="warning">mdi-star</v-icon>
              <h3 class="text-h4 mt-2">{{ user.rating.toFixed(1) }}</h3>
              <p class="text-grey">Valutazione Media</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="3">
          <v-card>
            <v-card-text class="text-center">
              <v-icon size="48" color="success">mdi-trophy</v-icon>
              <h3 class="text-h4 mt-2">{{ user.level }}</h3>
              <p class="text-grey">Livello</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="3">
          <v-card>
            <v-card-text class="text-center">
              <v-icon size="48" color="info">mdi-lightning-bolt</v-icon>
              <h3 class="text-h4 mt-2">{{ user.xp }}</h3>
              <p class="text-grey">Punti Esperienza</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Bio and Info -->
      <v-row class="mb-6">
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>Informazioni</v-card-title>
            <v-card-text>
              <v-list>
                <v-list-item prepend-icon="mdi-soccer">
                  <v-list-item-title>{{ getSportLabel(user.preferred_sport) }}</v-list-item-title>
                  <v-list-item-subtitle>Sport Preferito</v-list-item-subtitle>
                </v-list-item>
                <v-list-item v-if="user.email" prepend-icon="mdi-email">
                  <v-list-item-title>{{ user.email }}</v-list-item-title>
                  <v-list-item-subtitle>Email</v-list-item-subtitle>
                </v-list-item>
                <v-list-item v-if="user.phone" prepend-icon="mdi-phone">
                  <v-list-item-title>{{ user.phone }}</v-list-item-title>
                  <v-list-item-subtitle>Telefono</v-list-item-subtitle>
                </v-list-item>
                <v-list-item v-if="user.date_of_birth" prepend-icon="mdi-cake">
                  <v-list-item-title>{{ formatDate(user.date_of_birth) }}</v-list-item-title>
                  <v-list-item-subtitle>Data di Nascita</v-list-item-subtitle>
                </v-list-item>
                <v-list-item prepend-icon="mdi-calendar">
                  <v-list-item-title>{{ formatDate(user.created_at) }}</v-list-item-title>
                  <v-list-item-subtitle>Membro dal</v-list-item-subtitle>
                </v-list-item>
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>Bio</v-card-title>
            <v-card-text>
              <p v-if="user.bio">{{ user.bio }}</p>
              <p v-else class="text-grey">Nessuna biografia disponibile</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Favorite Sports -->
      <v-row class="mb-6" v-if="user.favorite_sports && user.favorite_sports.length > 0">
        <v-col cols="12">
          <v-card>
            <v-card-title>Sport Preferiti</v-card-title>
            <v-card-text>
              <v-chip
                v-for="sport in user.favorite_sports"
                :key="sport"
                class="mr-2 mb-2"
                color="primary"
                variant="outlined"
              >
                {{ sport }}
              </v-chip>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <!-- Edit Profile Dialog -->
    <v-dialog v-model="editDialog" max-width="600">
      <v-card>
        <v-card-title>Modifica Profilo</v-card-title>
        <v-card-text>
          <v-form>
            <v-text-field
              v-model="editForm.username"
              label="Username"
              prepend-icon="mdi-at"
            ></v-text-field>
            <v-text-field
              v-model="editForm.email"
              label="Email"
              prepend-icon="mdi-email"
              type="email"
            ></v-text-field>
            <v-text-field
              v-model="editForm.phone"
              label="Telefono"
              prepend-icon="mdi-phone"
            ></v-text-field>
            <v-textarea
              v-model="editForm.bio"
              label="Bio"
              prepend-icon="mdi-text"
              rows="3"
            ></v-textarea>
            <v-text-field
              v-model="editForm.avatar_url"
              label="URL Immagine Profilo"
              prepend-icon="mdi-image"
              hint="Inserisci l'URL di un'immagine"
            ></v-text-field>
            <v-select
              v-model="editForm.preferred_sport"
              :items="AVAILABLE_SPORTS"
              item-title="label"
              item-value="value"
              label="Sport Preferito"
              prepend-icon="mdi-soccer"
              hint="Questo sport sarà il filtro predefinito"
            ></v-select>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="editDialog = false">Annulla</v-btn>
          <v-btn color="primary" @click="saveProfile" :loading="saving">Salva</v-btn>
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
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { getUserById, updateUser } from '@/services/users.service';
import { AVAILABLE_SPORTS } from '@/stores/sport-filter.store';
import type { User } from '@/types/models';

const route = useRoute();
const authStore = useAuthStore();

const user = ref<User | null>(null);
const loading = ref(false);
const editDialog = ref(false);
const saving = ref(false);

const editForm = ref({
  username: '',
  email: '',
  phone: '',
  bio: '',
  avatar_url: '',
  preferred_sport: 'calcio',
});

const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

const isOwnProfile = computed(() => {
  return !route.params.id || route.params.id === authStore.currentUser?.id;
});

onMounted(async () => {
  await loadProfile();
});

async function loadProfile() {
  loading.value = true;

  try {
    const userId = route.params.id as string || authStore.currentUser?.id;
    
    if (!userId) {
      user.value = authStore.currentUser;
    } else {
      const { data, error } = await getUserById(userId);
      if (error) {
        showMessage(error, 'error');
      } else {
        user.value = data;
      }
    }

    if (user.value) {
      editForm.value = {
        username: user.value.username || '',
        email: user.value.email || '',
        phone: user.value.phone || '',
        bio: user.value.bio || '',
        avatar_url: user.value.avatar_url || '',
        preferred_sport: user.value.preferred_sport || 'calcio',
      };
    }
  } finally {
    loading.value = false;
  }
}

async function saveProfile() {
  if (!user.value) return;

  saving.value = true;

  try {
    const { data, error } = await updateUser(user.value.id, editForm.value);

    if (error) {
      showMessage(error, 'error');
    } else if (data) {
      user.value = data;
      if (isOwnProfile.value) {
        authStore.updateCurrentUser(data);
      }
      editDialog.value = false;
      showMessage('Profilo aggiornato con successo!', 'success');
    }
  } finally {
    saving.value = false;
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function getSportLabel(sportValue: string): string {
  const sport = AVAILABLE_SPORTS.find(s => s.value === sportValue);
  return sport ? sport.label : sportValue;
}

function showMessage(text: string, color: string = 'success') {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
}
</script>

<style scoped>
.v-avatar {
  border: 3px solid white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
</style>
