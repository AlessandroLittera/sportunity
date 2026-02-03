<template>
  <div class="map-container">
    <div ref="mapElement" class="map-element"></div>
    
    <!-- Recenter FAB -->
    <v-btn
      v-if="showRecenterButton"
      icon="mdi-crosshairs-gps"
      color="primary"
      class="recenter-btn"
      @click="recenterMap"
      elevation="4"
    ></v-btn>

    <!-- Loading overlay -->
    <v-overlay
      :model-value="loading"
      contained
      class="align-center justify-center"
    >
      <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
    </v-overlay>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import L from 'leaflet';
import type { Coordinates } from '@/types/maps';
import type { Field } from '@/types/models';

// Fix Leaflet default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  iconRetinaUrl: iconRetina,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface Props {
  center: Coordinates;
  zoom?: number;
  fields?: Field[];
  loading?: boolean;
  showRecenterButton?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  zoom: 13,
  fields: () => [],
  loading: false,
  showRecenterButton: true,
});

const emit = defineEmits<{
  (e: 'field-click', field: Field): void;
  (e: 'map-ready'): void;
}>();

const mapElement = ref<HTMLElement | null>(null);
let map: L.Map | null = null;
let markers: L.Marker[] = [];
let userMarker: L.Marker | null = null;

onMounted(() => {
  initMap();
});

onBeforeUnmount(() => {
  if (map) {
    map.remove();
    map = null;
  }
});

// Watch for center changes
watch(() => props.center, (newCenter) => {
  if (map && newCenter && newCenter.lat && newCenter.lng) {
    map.setView([newCenter.lat, newCenter.lng], props.zoom);
    updateUserMarker(newCenter);
  }
}, { deep: true });

// Watch for fields changes
watch(() => props.fields, (newFields) => {
  updateMarkers(newFields);
}, { deep: true });

function initMap() {
  if (!mapElement.value) return;

  // Ensure we have valid coordinates
  const lat = props.center?.lat || 41.9028;
  const lng = props.center?.lng || 12.4964;

  // Create map
  map = L.map(mapElement.value, {
    zoomControl: true,
  }).setView([lat, lng], props.zoom);

  // Add OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);

  // Add user marker
  updateUserMarker(props.center);

  // Add field markers
  updateMarkers(props.fields);

  emit('map-ready');
}

function updateUserMarker(location: Coordinates) {
  if (!map || !location) return;

  // Validate coordinates
  if (typeof location.lat !== 'number' || typeof location.lng !== 'number') return;

  // Remove existing user marker
  if (userMarker) {
    map.removeLayer(userMarker);
  }

  // Create custom user marker icon
  const userIcon = L.divIcon({
    className: 'user-marker',
    html: '<div class="user-marker-inner"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  // Add new user marker
  userMarker = L.marker([location.lat, location.lng], {
    icon: userIcon,
    zIndexOffset: 1000,
  }).addTo(map);

  userMarker.bindPopup('La tua posizione');
}

function updateMarkers(fields: Field[]) {
  if (!map) return;

  // Remove existing markers
  markers.forEach(marker => map?.removeLayer(marker));
  markers = [];

  // Add new markers
  fields.forEach(field => {
    if (!field.location) return;

    const marker = L.marker([field.location.lat, field.location.lng])
      .addTo(map!);

    // Create popup content
    const popupContent = createPopupContent(field);
    marker.bindPopup(popupContent);

    // Handle marker click
    marker.on('click', () => {
      emit('field-click', field);
    });

    markers.push(marker);
  });

  // Fit bounds if we have markers
  if (markers.length > 0) {
    const group = L.featureGroup(markers);
    map.fitBounds(group.getBounds().pad(0.1));
  }
}

function createPopupContent(field: Field): string {
  return `
    <div class="field-popup">
      <h3>${field.name}</h3>
      <p class="address">${field.address}</p>
      <div class="sports">
        ${field.sports_supported.map(sport => `<span class="sport-chip">${sport}</span>`).join('')}
      </div>
    </div>
  `;
}

function recenterMap() {
  if (map && props.center) {
    map.setView([props.center.lat, props.center.lng], props.zoom, {
      animate: true,
      duration: 0.5,
    });
  }
}
</script>

<style scoped>
.map-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 400px;
}

.map-element {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
}

.recenter-btn {
  position: absolute;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

:deep(.user-marker) {
  background: none;
  border: none;
}

:deep(.user-marker-inner) {
  width: 20px;
  height: 20px;
  background: #2196F3;
  border: 3px solid white;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(33, 150, 243, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(33, 150, 243, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(33, 150, 243, 0);
  }
}

:deep(.field-popup) {
  padding: 8px;
  min-width: 200px;
}

:deep(.field-popup h3) {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

:deep(.field-popup .address) {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
}

:deep(.field-popup .sports) {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

:deep(.field-popup .sport-chip) {
  display: inline-block;
  padding: 2px 8px;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 12px;
  font-size: 12px;
}
</style>
