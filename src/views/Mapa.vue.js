import { ref, onMounted } from 'vue';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import GeoJSON from 'ol/format/GeoJSON';
import { fromLonLat } from 'ol/proj';
import { Fill, Stroke, Style } from 'ol/style';
import { defaults as defaultControls, Zoom, ScaleLine } from 'ol/control';
import 'ol/ol.css';
import Boton from '@/components/Boton.vue';
import miGeoJSON from '@/assets/data/colonias-cdmx-.json';
const centroCDMX = fromLonLat([-99.1332, 19.4326]);
const mapContainer = ref(null);
let mapa = ref(null);
let capaVectorial = ref(null);
onMounted(() => {
    mapa.value = new Map({
        target: mapContainer.value,
        layers: [
            new TileLayer({
                source: new OSM({
                    attributions: [
                        '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors'
                    ]
                })
            })
        ],
        view: new View({
            center: centroCDMX,
            zoom: 13
        }),
        controls: defaultControls({
            zoom: true
        }).extend([
            new Zoom({
                className: 'ol-zoom custom-zoom-control',
                zoomInLabel: '+',
                zoomOutLabel: '-'
            }),
            new ScaleLine({
                className: 'custom-scale-line',
                minWidth: 100
            })
        ])
    });
});
const cargarGeoJSON = () => {
    if (capaVectorial.value) {
        mapa.value.removeLayer(capaVectorial.value);
    }
    const fuente = new VectorSource({
        features: new GeoJSON().readFeatures(miGeoJSON, {
            featureProjection: 'EPSG:3857'
        })
    });
    capaVectorial.value = new VectorLayer({
        source: fuente,
        style: new Style({
            fill: new Fill({
                color: 'rgba(157, 33, 72, 0.3)' // Usando color guinda-100 con transparencia
            }),
            stroke: new Stroke({
                color: 'rgba(157, 33, 72, 0.8)',
                width: 2
            })
        })
    });
    mapa.value.addLayer(capaVectorial.value);
    mapa.value.getView().fit(fuente.getExtent(), {
        padding: [50, 50, 50, 50],
        duration: 1000
    });
};
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "w-full h-[80vh] relative" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ref: "mapContainer",
    ...{ class: "w-full h-full" },
});
/** @type {typeof __VLS_ctx.mapContainer} */ ;
/** @type {[typeof Boton, typeof Boton, ]} */ ;
// @ts-ignore
const __VLS_0 = __VLS_asFunctionalComponent(Boton, new Boton({
    ...{ 'onClick': {} },
    variante: "primario",
    tamano: "mediano",
    ...{ class: "mt-4 mx-auto" },
}));
const __VLS_1 = __VLS_0({
    ...{ 'onClick': {} },
    variante: "primario",
    tamano: "mediano",
    ...{ class: "mt-4 mx-auto" },
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
let __VLS_3;
let __VLS_4;
let __VLS_5;
const __VLS_6 = {
    onClick: (__VLS_ctx.cargarGeoJSON)
};
__VLS_2.slots.default;
var __VLS_2;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['h-[80vh]']} */ ;
/** @type {__VLS_StyleScopedClasses['relative']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['h-full']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-4']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            Boton: Boton,
            mapContainer: mapContainer,
            cargarGeoJSON: cargarGeoJSON,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
