<template>
  <v-container fluid class="pa-0">
    <!-- Hero Section with Map -->
    <v-row no-gutters>
      <v-col cols="12">
        <div class="hero-section">
          <div class="hero-overlay">
            <h1 class="text-h2 font-weight-bold mb-4 text-white">
              Matchio
            </h1>
            <p class="text-h5 text-white mb-6">
              Trova partite e tornei vicino a te
            </p>
          </div>
        </div>
      </v-col>
    </v-row>

    <!-- Sport Selector -->
    <v-row class="mt-4">
      <v-col cols="12">
        <v-card>
          <v-card-text>
            <div class="d-flex align-center mb-2">
              <v-icon class="mr-2">mdi-filter</v-icon>
              <span class="text-h6">Seleziona Sport</span>
            </div>
            <v-chip-group
              v-model="selectedSportIndex"
              selected-class="text-primary"
              mandatory
            >
              <v-chip
                v-for="sport in AVAILABLE_SPORTS"
                :key="sport.value"
                :prepend-icon="sport.icon"
                filter
                variant="outlined"
              >
                {{ sport.label }}
              </v-chip>
            </v-chip-group>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Map Section -->
    <v-row class="mt-4">
      <v-col cols="12">
        <v-card>
          <v-card-title class="d-flex align-center">
            <v-icon class="mr-2">mdi-map</v-icon>
            Campi Disponibili
            <v-spacer></v-spacer>
            <v-chip color="primary" variant="outlined">
              {{ mapFields.length }} campi
            </v-chip>
          </v-card-title>
          <v-card-text class="pa-0">
            <div style="height: 500px;">
              <MapContainer
                :center="userLocation || getLocation()"
                :fields="mapFields"
                :loading="isLoadingData"
                @field-click="handleFieldClick"
              />
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Quick Stats -->
    <v-row class="my-8">
      <v-col cols="12" md="4">
        <v-card class="pa-6 text-center" elevation="2">
          <v-icon size="64" color="primary">mdi-soccer</v-icon>
          <h3 class="text-h4 my-4">{{ openGamesCount }}</h3>
          <p class="text-body-1">Partite Aperte</p>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="pa-6 text-center" elevation="2">
          <v-icon size="64" color="secondary">mdi-trophy</v-icon>
          <h3 class="text-h4 my-4">{{ upcomingTournamentsCount }}</h3>
          <p class="text-body-1">Tornei in Arrivo</p>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="pa-6 text-center" elevation="2">
          <v-icon size="64" color="accent">mdi-map-marker</v-icon>
          <h3 class="text-h4 my-4">{{ mapFields.length }}</h3>
          <p class="text-body-1">Campi Attivi</p>
        </v-card>
      </v-col>
    </v-row>

    <!-- CTA Section -->
    <v-row class="my-12">
      <v-col cols="12">
        <v-card color="primary" class="pa-8 text-center">
          <h2 class="text-h4 mb-4 text-white">Pronto a Giocare?</h2>
          <p class="text-h6 mb-6 text-white">
            Unisciti alla community e inizia a giocare oggi!
          </p>
          <v-btn v-if="!authStore.isAuthenticated" size="large" color="white" to="/login">
            Registrati Ora
          </v-btn>
          <div v-else class="d-flex justify-center gap-4">
            <v-btn size="large" color="white" to="/games">
              <v-icon start>mdi-soccer</v-icon>
              Trova Partite
            </v-btn>
            <v-btn size="large" color="white" variant="outlined" to="/tournaments">
              <v-icon start>mdi-trophy</v-icon>
              Tornei
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Field Bottom Sheet -->
    <FieldBottomSheet
      v-model="showFieldSheet"
      :field="selectedField"
      :games="fieldGames"
      :tournaments="fieldTournaments"
      :distance="selectedFieldDistance"
    />
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { useFieldsStore } from '@/stores/fields.store';
import { useGamesStore } from '@/stores/games.store';
import { useTournamentsStore } from '@/stores/tournaments.store';
import { useSportFilterStore, AVAILABLE_SPORTS } from '@/stores/sport-filter.store';
import { useGeolocation } from '@/composables/useGeolocation';
import MapContainer from '@/components/map/MapContainer.vue';
import FieldBottomSheet from '@/components/map/FieldBottomSheet.vue';
import type { Field, Game, Tournament } from '@/types/models';

const authStore = useAuthStore();
const fieldsStore = useFieldsStore();
const gamesStore = useGamesStore();
const tournamentsStore = useTournamentsStore();
const sportFilterStore = useSportFilterStore();
const { userLocation, requestLocation, getLocation } = useGeolocation();

const selectedSportIndex = ref(0);
const showFieldSheet = ref(false);
const selectedField = ref<Field | null>(null);
const selectedFieldDistance = ref<number | null>(null);

const isLoadingData = computed(() => 
  fieldsStore.isLoading || gamesStore.isLoading || tournamentsStore.isLoading
);

const currentSport = computed(() => AVAILABLE_SPORTS[selectedSportIndex.value].value);

// Filter fields with active content for selected sport
const mapFields = computed(() => {
  return fieldsStore.fieldsWithActiveContent(
    currentSport.value,
    gamesStore.games,
    tournamentsStore.tournaments
  );
});

// Games for selected field
const fieldGames = computed(() => {
  if (!selectedField.value) return [];
  return gamesStore.games.filter(game => 
    game.field_id === selectedField.value!.id &&
    game.sport_type === currentSport.value &&
    game.status === 'open'
  );
});

// Tournaments for selected field (simplified - tournaments don't have direct field_id)
const fieldTournaments = computed(() => {
  if (!selectedField.value) return [];
  return tournamentsStore.tournaments.filter(tournament =>
    tournament.sport_type === currentSport.value &&
    tournament.status === 'upcoming'
  );
});

const openGamesCount = computed(() => 
  gamesStore.games.filter(g => 
    g.status === 'open' && g.sport_type === currentSport.value
  ).length
);

const upcomingTournamentsCount = computed(() =>
  tournamentsStore.tournaments.filter(t => 
    t.status === 'upcoming' && t.sport_type === currentSport.value
  ).length
);

onMounted(async () => {
  // Request geolocation
  await requestLocation();

  // Load data
  await Promise.all([
    fieldsStore.fetchFields(),
    gamesStore.fetchGames(),
    tournamentsStore.fetchTournaments(),
  ]);
});

// Watch sport changes
watch(selectedSportIndex, (newIndex) => {
  const sport = AVAILABLE_SPORTS[newIndex];
  sportFilterStore.setSport(sport.value);
});

function handleFieldClick(field: Field) {
  selectedField.value = field;
  
  // Calculate distance if we have user location
  if (userLocation.value && field.location) {
    selectedFieldDistance.value = calculateDistance(
      userLocation.value.lat,
      userLocation.value.lng,
      field.location.lat,
      field.location.lng
    );
  } else {
    selectedFieldDistance.value = null;
  }
  
  showFieldSheet.value = true;
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
</script>

<style scoped>
.hero-section {
  position: relative;
  height: 300px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-overlay {
  text-align: center;
  z-index: 1;
}

.gap-4 {
  gap: 16px;
}
</style>
