<template>
  <v-container fluid>
    <!-- Header -->
    <v-row class="mb-4">
      <v-col cols="12" md="8">
        <h1 class="text-h3 mb-2">Campi {{ sportFilterStore.sportLabel }}</h1>
        <p class="text-subtitle-1 text-grey">
          Trova campi sportivi nella tua zona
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
          Aggiungi Campo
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
          <v-col cols="12" md="4">
            <v-text-field
              v-model="searchQuery"
              label="Cerca per nome"
              prepend-icon="mdi-magnify"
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
          <v-col cols="12" md="4">
            <v-select
              v-model="amenitiesFilter"
              :items="amenitiesOptions"
              label="Servizi"
              prepend-icon="mdi-star"
              variant="outlined"
              density="comfortable"
              multiple
              chips
              closable-chips
            ></v-select>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Loading State -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
        <p class="text-h6 mt-4">Caricamento campi...</p>
      </v-col>
    </v-row>

    <!-- Error State -->
    <v-alert v-else-if="error" type="error" class="mb-6">
      {{ error }}
    </v-alert>

    <!-- Empty State -->
    <v-row v-else-if="filteredFields.length === 0">
      <v-col cols="12">
        <v-card class="text-center pa-12">
          <v-icon size="80" color="grey-lighten-1">mdi-map-marker-off</v-icon>
          <h3 class="text-h5 mt-4 mb-2">Nessun campo trovato</h3>
          <p class="text-body-1 text-grey mb-6">
            Non ci sono campi per {{ sportFilterStore.sportLabel }} disponibili al momento.
          </p>
          <v-btn
            v-if="authStore.isAuthenticated && authStore.isOrganization"
            color="primary"
            size="large"
            @click="showCreateDialog = true"
          >
            Aggiungi il Primo Campo
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <!-- Fields List -->
    <v-row v-else>
      <v-col
        v-for="field in filteredFields"
        :key="field.id"
        cols="12"
        md="6"
        lg="4"
      >
        <v-card hover @click="$router.push(`/fields/${field.id}`)">
          <v-card-title class="d-flex align-center">
            <v-icon :icon="sportFilterStore.sportIcon" class="mr-2"></v-icon>
            {{ field.name }}
          </v-card-title>

          <v-card-subtitle>
            <v-icon size="small">mdi-map-marker</v-icon>
            {{ field.address }}
          </v-card-subtitle>

          <v-card-text>
            <!-- Sports Supported -->
            <div class="mb-3">
              <div class="text-caption text-grey mb-1">Sport Supportati:</div>
              <v-chip
                v-for="sport in field.sports_supported"
                :key="sport"
                size="small"
                class="mr-1 mb-1"
                variant="outlined"
              >
                {{ sport }}
              </v-chip>
            </div>

            <!-- Capacity and Price -->
            <div class="mb-2">
              <v-icon size="small">mdi-account-group</v-icon>
              Capacità: {{ field.capacity }} persone
            </div>

            <div v-if="field.hourly_rate" class="mb-2">
              <v-icon size="small">mdi-currency-eur</v-icon>
              {{ field.hourly_rate }}€/ora
            </div>

            <!-- Amenities -->
            <div class="mt-3">
              <v-chip
                v-if="field.has_food"
                size="x-small"
                class="mr-1 mb-1"
                color="success"
                variant="outlined"
              >
                🍔 Cibo
              </v-chip>
              <v-chip
                v-if="field.has_bar"
                size="x-small"
                class="mr-1 mb-1"
                color="success"
                variant="outlined"
              >
                🍺 Bar
              </v-chip>
              <v-chip
                v-if="field.has_showers"
                size="x-small"
                class="mr-1 mb-1"
                color="success"
                variant="outlined"
              >
                🚿 Docce
              </v-chip>
              <v-chip
                v-if="field.has_parking"
                size="x-small"
                class="mr-1 mb-1"
                color="success"
                variant="outlined"
              >
                🚗 Parcheggio
              </v-chip>
            </div>

            <!-- Contact Info -->
            <v-divider class="my-3"></v-divider>
            <div v-if="field.contact_email || field.contact_phone" class="text-caption">
              <div v-if="field.contact_email">
                <v-icon size="x-small">mdi-email</v-icon>
                {{ field.contact_email }}
              </div>
              <div v-if="field.contact_phone">
                <v-icon size="x-small">mdi-phone</v-icon>
                {{ field.contact_phone }}
              </div>
            </div>
          </v-card-text>

          <v-card-actions>
            <v-btn
              color="primary"
              variant="text"
              @click.stop="$router.push(`/fields/${field.id}`)"
            >
              Dettagli
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn icon="mdi-chevron-right" variant="text"></v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- Create Field Dialog -->
    <v-dialog v-model="showCreateDialog" max-width="600">
      <v-card>
        <v-card-title>Aggiungi Nuovo Campo</v-card-title>
        <v-card-text>
          <p class="text-body-2 text-grey mb-4">
            Funzionalità in sviluppo. Sarà possibile aggiungere campi con nome, indirizzo, sport supportati, capacità, servizi e contatti.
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
import { getAllFields } from '@/services/fields.service';
import type { Field } from '@/types/models';

const router = useRouter();
const authStore = useAuthStore();
const sportFilterStore = useSportFilterStore();

const fields = ref<Field[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const showCreateDialog = ref(false);

// Filters
const searchQuery = ref('');
const maxDistance = ref(50);
const amenitiesFilter = ref<string[]>([]);

const amenitiesOptions = [
  { title: '🍔 Cibo', value: 'food' },
  { title: '🍺 Bar', value: 'bar' },
  { title: '🚿 Docce', value: 'showers' },
  { title: '🚗 Parcheggio', value: 'parking' },
];

// Snackbar
const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

// Computed
const filteredFields = computed(() => {
  let filtered = fields.value;

  // Filter by sport
  filtered = filtered.filter(field => 
    field.sports_supported.includes(sportFilterStore.selectedSport)
  );

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(field =>
      field.name.toLowerCase().includes(query) ||
      field.address.toLowerCase().includes(query)
    );
  }

  // Filter by amenities
  if (amenitiesFilter.value.length > 0) {
    filtered = filtered.filter(field => {
      return amenitiesFilter.value.every(amenity => {
        switch (amenity) {
          case 'food': return field.has_food;
          case 'bar': return field.has_bar;
          case 'showers': return field.has_showers;
          case 'parking': return field.has_parking;
          default: return true;
        }
      });
    });
  }

  return filtered;
});

// Methods
async function loadFields() {
  loading.value = true;
  error.value = null;

  const { data, error: err } = await getAllFields();

  if (err) {
    error.value = err;
  } else if (data) {
    fields.value = data;
  }

  loading.value = false;
}

function showMessage(text: string, color: string = 'success') {
  snackbarText.value = text;
  snackbarColor.value = color;
  snackbar.value = true;
}

// Lifecycle
onMounted(() => {
  loadFields();
});

// Watch sport filter changes
watch(() => sportFilterStore.selectedSport, () => {
  // Fields are already loaded, just filter them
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
