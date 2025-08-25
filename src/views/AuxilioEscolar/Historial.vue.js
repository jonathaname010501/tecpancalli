import { onMounted, ref, computed } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import casas from "@/assets/data/casas.json";
const router = useRouter();
const userStore = useUserStore();
const authStore = useAuthStore();
// Estado
const loading = ref(true);
const reportes = ref([]); // [{ id, fecha, escuela, id_casa, tipo, ... }]
const error = ref(null);
// Filtros
const fecha = ref(""); // Única fecha
const filtroCasa = ref("");
// Lista de casas
const casasList = ref(casas);
// Establecer fecha por defecto: hoy
const hoy = new Date().toISOString().split("T")[0];
fecha.value = hoy;
// Obtener datos al montar
onMounted(async () => {
    try {
        if (!userStore.id_escuela) {
            await userStore.fetchUserData();
            await userStore.fetchSchoolData();
        }
        // Establecer casa por defecto
        if (userStore.casa && !filtroCasa.value) {
            const casaMatch = casasList.value.find(c => c.alcaldia === userStore.casa);
            if (casaMatch) {
                filtroCasa.value = casaMatch.id_casa;
            }
        }
        await cargarHistorial();
    }
    catch (err) {
        error.value = "Error al cargar el historial.";
        console.error(err);
    }
    finally {
        loading.value = false;
    }
});
// Cargar historial (simulado)
const cargarHistorial = async () => {
    // Aquí iría: await api.get("/reportes/historial", { params: { fecha, id_casa } })
    // Datos de ejemplo: combinamos llegadas y términos como eventos separados
    reportes.value = [
        {
            id: 1,
            tipo: "llegada",
            fecha: "2024-08-22",
            escuela: "Primaria 1",
            id_casa: 1,
            clases: true,
            gestiones: 0,
            incidencias: 0,
            comunicaciones: 0
        },
        {
            id: 2,
            tipo: "termino",
            fecha: "2024-08-22",
            escuela: "Primaria 1",
            id_casa: 1,
            clases: true,
            gestiones: 2,
            incidencias: 1,
            comunicaciones: 3
        },
        {
            id: 3,
            tipo: "llegada",
            fecha: "2024-08-22",
            escuela: "Secundaria 2",
            id_casa: 2,
            clases: true,
            gestiones: 0,
            incidencias: 0,
            comunicaciones: 1
        },
        {
            id: 4,
            tipo: "llegada",
            fecha: "2024-08-21",
            escuela: "Jardín 1",
            id_casa: 1,
            clases: false,
            gestiones: 0,
            incidencias: 0,
            comunicaciones: 0
        }
    ];
};
// Filtrar reportes por fecha y casa
const reportesFiltrados = computed(() => {
    return reportes.value.filter(r => {
        const porFecha = !fecha.value || r.fecha === fecha.value;
        const porCasa = !filtroCasa.value || r.id_casa === Number(filtroCasa.value);
        return porFecha && porCasa;
    });
});
// Obtener nombre de la casa
const nombreCasa = (id) => {
    const casa = casasList.value.find(c => c.id_casa === id);
    return casa ? casa.nombre_completo : "Sin casa";
};
// Navegar a detalle
const verDetalles = (reporte) => {
    router.push({
        name: "ReporteDetalle",
        params: { id: reporte.id, tipo: reporte.tipo }
    });
};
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
    ...{ class: "flex-grow container mx-auto px-4 py-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "text-center mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({
    ...{ class: "titulo-1 text-guinda-100" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "cuerpo-2 text-gris-80" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "bg-marfil border-radio-4 sombra p-6 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
    ...{ class: "block cuerpo-2 text-gris-100 mb-2" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "date",
    ...{ class: "w-full p-2 border border-gris-40 rounded" },
});
(__VLS_ctx.fecha);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "md:col-span-2" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
    ...{ class: "block cuerpo-2 text-gris-100 mb-2" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.select, __VLS_intrinsicElements.select)({
    value: (__VLS_ctx.filtroCasa),
    ...{ class: "w-full p-2 border border-gris-40 rounded" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
    value: "",
});
for (const [casa] of __VLS_getVForSourceType((__VLS_ctx.casasList))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
        key: (casa.id_casa),
        value: (casa.id_casa),
    });
    (casa.nombre_completo);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "bg-white border-radio-4 sombra overflow-hidden" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.table, __VLS_intrinsicElements.table)({
    ...{ class: "w-full" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.thead, __VLS_intrinsicElements.thead)({
    ...{ class: "bg-guinda-100 text-white" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({
    ...{ class: "py-3 px-4 text-left" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({
    ...{ class: "py-3 px-4 text-center" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({
    ...{ class: "py-3 px-4 text-center" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({
    ...{ class: "py-3 px-4 text-center" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.tbody, __VLS_intrinsicElements.tbody)({});
for (const [reporte] of __VLS_getVForSourceType((__VLS_ctx.reportesFiltrados))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({
        key: (reporte.id),
        ...{ class: (reporte.tipo === 'llegada' ? 'bg-azul-5' : 'bg-dorado-5') },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        ...{ class: "py-3 px-4 cuerpo-2 text-gris-100" },
    });
    (reporte.escuela);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        ...{ class: "py-3 px-4 cuerpo-2 text-gris-80 text-center" },
    });
    (__VLS_ctx.nombreCasa(reporte.id_casa));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        ...{ class: "py-3 px-4 text-center" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "inline-block px-3 py-1 text-xs font-medium rounded-full" },
        ...{ class: (reporte.tipo === 'llegada'
                ? 'bg-azul-100 text-azul-800'
                : 'bg-dorado-100 text-dorado-800') },
    });
    (reporte.tipo === 'llegada' ? 'Llegada' : 'Término');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        ...{ class: "py-3 px-4 text-center" },
    });
    /** @type {[typeof Boton, typeof Boton, ]} */ ;
    // @ts-ignore
    const __VLS_3 = __VLS_asFunctionalComponent(Boton, new Boton({
        ...{ 'onClick': {} },
        variante: "secundario",
        tamano: "pequeno",
    }));
    const __VLS_4 = __VLS_3({
        ...{ 'onClick': {} },
        variante: "secundario",
        tamano: "pequeno",
    }, ...__VLS_functionalComponentArgsRest(__VLS_3));
    let __VLS_6;
    let __VLS_7;
    let __VLS_8;
    const __VLS_9 = {
        onClick: (...[$event]) => {
            __VLS_ctx.verDetalles(reporte);
        }
    };
    __VLS_5.slots.default;
    var __VLS_5;
}
if (__VLS_ctx.reportesFiltrados.length === 0) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "text-center py-8 cuerpo-2 text-gris-80" },
    });
}
/** @type {[typeof Footer, ]} */ ;
// @ts-ignore
const __VLS_10 = __VLS_asFunctionalComponent(Footer, new Footer({}));
const __VLS_11 = __VLS_10({}, ...__VLS_functionalComponentArgsRest(__VLS_10));
/** @type {__VLS_StyleScopedClasses['min-h-screen']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-col']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-grow']} */ ;
/** @type {__VLS_StyleScopedClasses['container']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['py-8']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-marfil']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['sombra']} */ ;
/** @type {__VLS_StyleScopedClasses['p-6']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['grid']} */ ;
/** @type {__VLS_StyleScopedClasses['grid-cols-1']} */ ;
/** @type {__VLS_StyleScopedClasses['md:grid-cols-3']} */ ;
/** @type {__VLS_StyleScopedClasses['gap-4']} */ ;
/** @type {__VLS_StyleScopedClasses['block']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-2']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['p-2']} */ ;
/** @type {__VLS_StyleScopedClasses['border']} */ ;
/** @type {__VLS_StyleScopedClasses['border-gris-40']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded']} */ ;
/** @type {__VLS_StyleScopedClasses['md:col-span-2']} */ ;
/** @type {__VLS_StyleScopedClasses['block']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-2']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['p-2']} */ ;
/** @type {__VLS_StyleScopedClasses['border']} */ ;
/** @type {__VLS_StyleScopedClasses['border-gris-40']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-white']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['sombra']} */ ;
/** @type {__VLS_StyleScopedClasses['overflow-hidden']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['text-white']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['text-left']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['inline-block']} */ ;
/** @type {__VLS_StyleScopedClasses['px-3']} */ ;
/** @type {__VLS_StyleScopedClasses['py-1']} */ ;
/** @type {__VLS_StyleScopedClasses['text-xs']} */ ;
/** @type {__VLS_StyleScopedClasses['font-medium']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-full']} */ ;
/** @type {__VLS_StyleScopedClasses['py-3']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['py-8']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            Header: Header,
            Footer: Footer,
            Boton: Boton,
            fecha: fecha,
            filtroCasa: filtroCasa,
            casasList: casasList,
            reportesFiltrados: reportesFiltrados,
            nombreCasa: nombreCasa,
            verDetalles: verDetalles,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
