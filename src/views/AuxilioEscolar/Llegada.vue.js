import Header from '@/components/Header.vue';
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import { ref, onMounted } from 'vue';
import { useLlegadaStore } from '@/stores/auxEsc';
import { useUserStore } from '@/stores/persona';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
const llegadaStore = useLlegadaStore();
const userStore = useUserStore();
const authStore = useAuthStore();
const router = useRouter();
// ✅ Estado del formulario
const hadClasses = ref(null); // null = no seleccionado
const userLocation = ref(null);
// ✅ Verificar estado al montar
onMounted(async () => {
    try {
        if (!userStore.id_escuela) {
            await userStore.fetchSchoolData();
            console.log("✅ id_escuela cargado:", userStore.id_escuela);
        }
        const id_persona = authStore.persona?.id_persona;
        const id_escuela = userStore.id_escuela;
        if (!id_persona) {
            throw new Error("No se encontró id_persona en authStore");
        }
        if (!id_escuela) {
            alert("No tienes escuela asignada.");
            return router.push("/");
        }
        await llegadaStore.verificarEstadoAsistencia();
        if (llegadaStore.registroLlegadaHoy) {
            alert("Ya registraste tu llegada para hoy.");
            return router.push("/");
        }
    }
    catch (err) {
        console.error("Error al verificar estado:", err);
        alert("Error al cargar datos. Intenta de nuevo.");
        router.push("/");
    }
});
// ✅ Manejar coordenadas
const handleCoords = (coords) => {
    console.log('📍 Ubicación actualizada:', coords);
    userLocation.value = coords;
};
// ✅ Confirmar registro
const confirmar = async () => {
    try {
        if (hadClasses.value === null) {
            alert('Por favor selecciona si la escuela tuvo clases');
            return;
        }
        if (!userLocation.value) {
            alert('Esperando obtención de ubicación...');
            return;
        }
        const id_persona = authStore.persona?.id_persona;
        const id_escuela = userStore.id_escuela;
        if (!id_persona || !id_escuela) {
            throw new Error("Faltan datos del usuario");
        }
        const formDataLlegada = {
            clases: hadClasses.value,
            latitude: userLocation.value.lat,
            longitude: userLocation.value.lng
        };
        await llegadaStore.registrarLlegada(formDataLlegada);
        alert('¡Registro exitoso!');
        router.push('/');
    }
    catch (error) {
        console.error('Error al registrar:', error);
        alert(llegadaStore.error || error.message || 'Error al registrar la asistencia');
    }
};
// ✅ Opciones
const options = [
    { label: 'Sí', value: true },
    { label: 'No', value: false }
];
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "min-h-screen flex flex-col" },
});
/** @type {[typeof Header, ]} */ ;
// @ts-ignore
const __VLS_0 = __VLS_asFunctionalComponent(Header, new Header({
    variant: "normal",
}));
const __VLS_1 = __VLS_0({
    variant: "normal",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
__VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
    ...{ class: "flex-grow container mx-auto px-4 max-w-2xl py-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "text-center mb-8 md:mb-12" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({
    ...{ class: "titulo-1 text-guinda-100 mb-4" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "cuerpo-2 text-gris-80" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "bg-marfil border-radio-4 sombra p-6 mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
    ...{ class: "titulo-2 text-gris-100 mb-6" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "space-y-4 mb-8" },
});
for (const [option] of __VLS_getVForSourceType((__VLS_ctx.options))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
        key: (option.value),
        ...{ class: "block bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors cursor-pointer" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        type: "radio",
        value: (option.value),
        ...{ class: "form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2 mr-3" },
    });
    (__VLS_ctx.hadClasses);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "cuerpo-2 text-gris-100" },
    });
    (option.label);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "bg-marfil border-radio-4 sombra p-6 mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
    ...{ class: "subtitulo-1 text-gris-100 mb-6" },
});
/** @type {[typeof GeoLocalizacion, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(GeoLocalizacion, new GeoLocalizacion({
    ...{ 'onCoordsUpdated': {} },
}));
const __VLS_4 = __VLS_3({
    ...{ 'onCoordsUpdated': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_3));
let __VLS_6;
let __VLS_7;
let __VLS_8;
const __VLS_9 = {
    onCoordsUpdated: (__VLS_ctx.handleCoords)
};
var __VLS_5;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "text-center mt-8" },
});
/** @type {[typeof Boton, typeof Boton, ]} */ ;
// @ts-ignore
const __VLS_10 = __VLS_asFunctionalComponent(Boton, new Boton({
    ...{ 'onClick': {} },
    variante: "primario",
    tamano: "grande",
    loading: (__VLS_ctx.llegadaStore.loading || __VLS_ctx.userStore.loading),
}));
const __VLS_11 = __VLS_10({
    ...{ 'onClick': {} },
    variante: "primario",
    tamano: "grande",
    loading: (__VLS_ctx.llegadaStore.loading || __VLS_ctx.userStore.loading),
}, ...__VLS_functionalComponentArgsRest(__VLS_10));
let __VLS_13;
let __VLS_14;
let __VLS_15;
const __VLS_16 = {
    onClick: (__VLS_ctx.confirmar)
};
__VLS_12.slots.default;
((__VLS_ctx.llegadaStore.loading || __VLS_ctx.userStore.loading) ? 'Registrando...' : 'Confirmar Registro');
var __VLS_12;
/** @type {[typeof Footer, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(Footer, new Footer({}));
const __VLS_18 = __VLS_17({}, ...__VLS_functionalComponentArgsRest(__VLS_17));
/** @type {__VLS_StyleScopedClasses['min-h-screen']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-col']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-grow']} */ ;
/** @type {__VLS_StyleScopedClasses['container']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['max-w-2xl']} */ ;
/** @type {__VLS_StyleScopedClasses['py-8']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['md:mb-12']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-4']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-marfil']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['sombra']} */ ;
/** @type {__VLS_StyleScopedClasses['p-6']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-6']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-4']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['block']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-white']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['p-4']} */ ;
/** @type {__VLS_StyleScopedClasses['hover:bg-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['transition-colors']} */ ;
/** @type {__VLS_StyleScopedClasses['cursor-pointer']} */ ;
/** @type {__VLS_StyleScopedClasses['form-radio']} */ ;
/** @type {__VLS_StyleScopedClasses['h-5']} */ ;
/** @type {__VLS_StyleScopedClasses['w-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['border-2']} */ ;
/** @type {__VLS_StyleScopedClasses['mr-3']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-marfil']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['sombra']} */ ;
/** @type {__VLS_StyleScopedClasses['p-6']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['subtitulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-6']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-8']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            Header: Header,
            Footer: Footer,
            Boton: Boton,
            GeoLocalizacion: GeoLocalizacion,
            llegadaStore: llegadaStore,
            userStore: userStore,
            hadClasses: hadClasses,
            handleCoords: handleCoords,
            confirmar: confirmar,
            options: options,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
