<script setup>
import { ref, onMounted, onUnmounted, nextTick, defineProps, defineEmits, computed } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Props (mantenidas 100% iguales)
const props = defineProps({
  lat: {
    type: Number,
    default: null
  },
  lng: {
    type: Number,
    default: null
  },
  modo: {
    type: String,
    default: 'geolocalizacion',
    validator: (value) => ['geolocalizacion', 'visualizacion', 'pinpoint'].includes(value)
  },
  permitePinpoint: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['coords-updated']);

// Solución para el icono marker de Leaflet (mantenida)
const initLeafletIcons = () => {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
};

initLeafletIcons();

// Estado (mantenido, pero mejor tipado)
const state = ref({
  loading: true,
  error: null,
  coords: null,
  accuracy: null
});

// ✅ NUEVO: ID único por instancia
const mapId = ref('map-' + Math.random().toString(36).substring(2, 9));

// ✅ NUEVO: Instancias de mapa y marcador como refs (no variables globales)
const mapInstance = ref(null);
const markerInstance = ref(null);

// Inicializa el mapa con una posición
const initMap = (position) => {
  nextTick(() => {
    // ✅ Usar el ID único
    const container = document.getElementById(mapId.value);
    if (!container) {
      state.value.error = 'Error al inicializar el mapa: contenedor no encontrado';
      return;
    }

    // Limpiar mapa anterior si existe
    if (container._leaflet_map) {
      container._leaflet_map.remove();
    }

    const userLocation = [position.coords.latitude, position.coords.longitude];

    // Configuración del mapa según el modo
    const mapOptions = {
      center: userLocation,
      zoom: 16,
      zoomControl: false,
      dragging: props.modo === 'geolocalizacion' || props.permitePinpoint,
      touchZoom: props.modo === 'geolocalizacion' || props.permitePinpoint,
      scrollWheelZoom: props.modo === 'geolocalizacion' || props.permitePinpoint,
      doubleClickZoom: props.modo === 'geolocalizacion' || props.permitePinpoint,
      boxZoom: props.modo === 'geolocalizacion' || props.permitePinpoint,
      keyboard: props.modo === 'geolocalizacion' || props.permitePinpoint,
      tap: props.modo === 'geolocalizacion' || props.permitePinpoint,
      attributionControl: false
    };

    // ✅ Asignar a ref
    mapInstance.value = L.map(mapId.value, mapOptions);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: ''
    }).addTo(mapInstance.value);

    // ✅ Asignar a ref
    markerInstance.value = L.marker(userLocation).addTo(mapInstance.value);

    // Agregar evento de click para pinpoint si está habilitado
    if (props.permitePinpoint) {
      mapInstance.value.on('click', handleMapClick);
    }

    setTimeout(() => {
      if (mapInstance.value) {
        mapInstance.value.invalidateSize();
      }
    }, 100);
  });
};

// Manejar click en el mapa para pinpoint
const handleMapClick = (e) => {
  if (!props.permitePinpoint) return;
  
  // Remover marker anterior si existe
  if (markerInstance.value) {
    mapInstance.value.removeLayer(markerInstance.value);
  }
  
  // Crear nuevo marker en la posición clickeada
  markerInstance.value = L.marker(e.latlng).addTo(mapInstance.value);
  
  // Emitir las nuevas coordenadas
  emit('coords-updated', {
    lat: e.latlng.lat,
    lng: e.latlng.lng,
    accuracy: 0 // precisión manual
  });
};

// Manejo de errores de geolocalización (mantenido)
const handleGeolocationError = (error) => {
  let message = 'Error al obtener la ubicación';
  switch(error.code) {
    case error.PERMISSION_DENIED:
      message = 'Debe habilitar GPS para continuar. Actualice la página y permita el acceso a la ubicación.';
      break;
    case error.POSITION_UNAVAILABLE:
      message = 'La información de ubicación no está disponible.';
      break;
    case error.TIMEOUT:
      message = 'Tiempo de espera para obtener ubicación agotado.';
      break;
  }
  state.value = { 
    loading: false, 
    error: message,
    coords: null,
    accuracy: null
  };
};

// Obtiene la ubicación según el modo
const getLocation = () => {
  // Coordenadas por defecto (CDMX)
  const defaultPosition = {
    coords: {
      latitude: 19.332739,
      longitude: -99.143583,
      accuracy: 0
    }
  };

  // Si es modo 'pinpoint', NO intentamos geolocalizar → usamos default o props
  if (props.modo === 'pinpoint') {
    let initialPosition = defaultPosition;
    
    // Si se pasaron lat/lng por props, usarlas
    if (props.lat !== null && props.lng !== null) {
      initialPosition = {
        coords: {
          latitude: props.lat,
          longitude: props.lng,
          accuracy: 0
        }
      };
    }

    state.value = { 
      loading: false, 
      error: null,
      coords: [initialPosition.coords.latitude, initialPosition.coords.longitude],
      accuracy: 0
    };
    initMap(initialPosition);
    return;
  }

  // Si es modo 'visualizacion' y tenemos coords, usarlas
  if (props.modo === 'visualizacion' && props.lat && props.lng) {
    const fakePosition = {
      coords: {
        latitude: props.lat,
        longitude: props.lng,
        accuracy: 0
      }
    };
    state.value = { 
      loading: false, 
      error: null,
      coords: [props.lat, props.lng],
      accuracy: 0
    };
    initMap(fakePosition);
    return;
  }

  // Para modo 'geolocalizacion': intentamos ubicación real
  state.value = { 
    loading: true, 
    error: null,
    coords: null,
    accuracy: null
  };

  // Si no hay soporte de geolocalización, usar default
  if (!navigator.geolocation) {
    state.value = { 
      loading: false, 
      error: 'Geolocalización no soportada. Mostrando ubicación predeterminada.',
      coords: [defaultPosition.coords.latitude, defaultPosition.coords.longitude],
      accuracy: 0
    };
    initMap(defaultPosition);
    emit('coords-updated', {
      lat: defaultPosition.coords.latitude,
      lng: defaultPosition.coords.longitude,
      accuracy: 0
    });
    return;
  }

  // Timeout para evitar bloqueo (8 segundos)
  const timeoutId = setTimeout(() => {
    console.warn('Geolocalización: timeout alcanzado, usando ubicación por defecto');
    state.value = { 
      loading: false, 
      error: 'Tiempo de espera agotado. Mostrando ubicación predeterminada.',
      coords: [defaultPosition.coords.latitude, defaultPosition.coords.longitude],
      accuracy: 0
    };
    initMap(defaultPosition);
    emit('coords-updated', {
      lat: defaultPosition.coords.latitude,
      lng: defaultPosition.coords.longitude,
      accuracy: 0
    });
  }, 8000);

  // Intentar obtener ubicación real
  navigator.geolocation.getCurrentPosition(
    (position) => {
      clearTimeout(timeoutId);
      state.value = { 
        loading: false, 
        error: null,
        coords: [position.coords.latitude, position.coords.longitude],
        accuracy: position.coords.accuracy
      };
      initMap(position);
      emit('coords-updated', {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy
      });
    },
    (error) => {
      clearTimeout(timeoutId);
      handleGeolocationError(error);
      
      // Después de error, usar ubicación por defecto
      setTimeout(() => {
        if (state.value.error && !state.value.coords) {
          state.value = { 
            loading: false, 
            error: state.value.error + ' Mostrando ubicación predeterminada.',
            coords: [defaultPosition.coords.latitude, defaultPosition.coords.longitude],
            accuracy: 0
          };
          initMap(defaultPosition);
          emit('coords-updated', {
            lat: defaultPosition.coords.latitude,
            lng: defaultPosition.coords.longitude,
            accuracy: 0
          });
        }
      }, 1000);
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 10000
    }
  );
};

// Manejo de redimensionamiento (actualizado para usar ref)
const handleResize = () => {
  if (mapInstance.value) {
    mapInstance.value.invalidateSize();
  }
};

// Lifecycle (actualizado para limpiar refs)
onMounted(() => {
  getLocation();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  if (mapInstance.value) {
    mapInstance.value.remove();
    mapInstance.value = null;
  }
  markerInstance.value = null;
  window.removeEventListener('resize', handleResize);
});
</script>

<template>
  <div class="geo-container">
    <!-- Estado de carga -->
    <div v-if="state.loading" class="loading-spinner">
      <div class="spinner"></div>
      <span>Obteniendo ubicación...</span>
    </div>

    <!-- Mensaje de error -->
    <div v-if="state.error" class="error-message">
      {{ state.error }}
      <button v-if="modo === 'geolocalizacion'" @click="getLocation" class="retry-button">Reintentar</button>
    </div>

    <!-- Contenedor del mapa -->
    <div v-if="state.coords && !state.loading" class="map-container">
      <!-- ✅ Usar ID único -->
      <div :id="mapId" class="mini-map"></div>
      <!-- Indicador de modo pinpoint -->
      <div 
        v-if="permitePinpoint" 
        class="pinpoint-indicator"
      >
        📍 Haz clic en el mapa para seleccionar ubicación
      </div>
    </div>
  </div>
</template>

<style scoped>
.geo-container {
  width: 100%;
  height: 100%;
}

.loading-spinner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top-color: #000;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-message {
  background-color: #ffebee;
  color: #d32f2f;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.retry-button {
  background: none;
  border: none;
  color: #d32f2f;
  text-decoration: underline;
  cursor: pointer;
  margin-left: 0.5rem;
}

.map-container {
  width: 100%;
  height: 300px;
  position: relative;
  z-index: 9;
}

.mini-map {
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
}

.pinpoint-indicator {
  position: absolute;
  top: 10px;
  left: 10px;
  background-color: rgba(255, 255, 255, 0.9);
  padding: 5px 10px;
  border-radius: 15px;
  font-size: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  z-index: 1000;
  pointer-events: none;
}
</style>