import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
// Solución para el icono marker de Leaflet
const initLeafletIcons = () => {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
};
initLeafletIcons();
const emit = defineEmits(['coords-updated']);
const state = ref({
    loading: true,
    error: null,
    coords: null,
    accuracy: null
});
let mapInstance = null;
let markerInstance = null;
const initMap = (position) => {
    // Esperamos a que el DOM esté listo
    nextTick(() => {
        const container = document.getElementById('miniMap');
        if (!container) {
            state.value.error = 'Error al inicializar el mapa: contenedor no encontrado';
            return;
        }
        if (container._leaflet_map) {
            container._leaflet_map.remove();
        }
        const userLocation = [position.coords.latitude, position.coords.longitude];
        mapInstance = L.map('miniMap', {
            center: userLocation,
            zoom: 16,
            zoomControl: false,
            dragging: false,
            touchZoom: false,
            scrollWheelZoom: false,
            doubleClickZoom: false,
            boxZoom: false,
            keyboard: false,
            tap: false,
            attributionControl: false
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: ''
        }).addTo(mapInstance);
        markerInstance = L.marker(userLocation).addTo(mapInstance);
        // Forzar redimensionamiento después de un breve retraso
        setTimeout(() => {
            mapInstance.invalidateSize();
        }, 100);
        emit('coords-updated', {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
        });
    });
};
const handleGeolocationError = (error) => {
    let message = 'Error al obtener la ubicación';
    switch (error.code) {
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
const getLocation = () => {
    state.value = {
        loading: true,
        error: null,
        coords: null,
        accuracy: null
    };
    if (!navigator.geolocation) {
        state.value = {
            loading: false,
            error: 'Geolocalización no es soportada por tu navegador.',
            coords: null,
            accuracy: null
        };
        return;
    }
    navigator.geolocation.getCurrentPosition((position) => {
        state.value = {
            loading: false,
            error: null,
            coords: [position.coords.latitude, position.coords.longitude],
            accuracy: position.coords.accuracy
        };
        initMap(position);
    }, handleGeolocationError, {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
    });
};
const handleResize = () => {
    if (mapInstance) {
        mapInstance.invalidateSize();
    }
};
onMounted(() => {
    getLocation();
    window.addEventListener('resize', handleResize);
});
onUnmounted(() => {
    if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
    }
    window.removeEventListener('resize', handleResize);
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "geo-container" },
});
if (__VLS_ctx.state.loading) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "loading-spinner" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "spinner" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
}
if (__VLS_ctx.state.error) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "error-message" },
    });
    (__VLS_ctx.state.error);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.getLocation) },
        ...{ class: "retry-button" },
    });
}
if (__VLS_ctx.state.coords && !__VLS_ctx.state.loading) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "map-container" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        id: "miniMap",
        ...{ class: "mini-map" },
    });
}
/** @type {__VLS_StyleScopedClasses['geo-container']} */ ;
/** @type {__VLS_StyleScopedClasses['loading-spinner']} */ ;
/** @type {__VLS_StyleScopedClasses['spinner']} */ ;
/** @type {__VLS_StyleScopedClasses['error-message']} */ ;
/** @type {__VLS_StyleScopedClasses['retry-button']} */ ;
/** @type {__VLS_StyleScopedClasses['map-container']} */ ;
/** @type {__VLS_StyleScopedClasses['mini-map']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            $emit: emit,
            state: state,
            getLocation: getLocation,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {
            $emit: emit,
        };
    },
});
; /* PartiallyEnd: #4569/main.vue */
