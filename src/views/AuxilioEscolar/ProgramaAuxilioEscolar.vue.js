import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import ProgramaCard from "@/components/Card.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { ref, onMounted, computed } from "vue";
const authStore = useAuthStore();
const userStore = useUserStore();
const horaActual = ref("");
const saludo = ref("");
const cargando = ref(true);
const actualizarHora = () => {
    const ahora = new Date();
    const horas = ahora.getHours();
    const minutos = ahora.getMinutes().toString().padStart(2, "0");
    horaActual.value = `${ahora.getHours()}:${minutos}`;
    if (horas < 12) {
        saludo.value = "Buenos días ";
    }
    else if (horas >= 12 && horas < 19) {
        saludo.value = "Buenas tardes ";
    }
    else {
        saludo.value = "Buenas noches ";
    }
};
onMounted(async () => {
    if (authStore.checkAuth()) {
        await userStore.fetchUserData();
        await userStore.fetchModules();
        await userStore.fetchSchoolData();
    }
    actualizarHora();
    cargando.value = false;
});
const puedeVerForms = computed(() => userStore.forms?.length > 0);
const puedeVerVistas = computed(() => userStore.vist?.length > 0);
const puedeVerLlegada = computed(() => userStore.forms?.includes(1) ?? false);
const puedeVerTermino = computed(() => userStore.forms?.includes(2) ?? false);
const puedeVerFueraDeHorario = computed(() => userStore.forms?.includes(3) ?? false);
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
/** @type {[typeof Header, ]} */ ;
// @ts-ignore
const __VLS_0 = __VLS_asFunctionalComponent(Header, new Header({
    variante: "normal",
}));
const __VLS_1 = __VLS_0({
    variante: "normal",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
__VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
    ...{ class: "min-h-screen" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "text-center mx-auto py-5" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({
    ...{ class: "titulo-1 text-guinda-100 mb-5" },
});
(__VLS_ctx.saludo);
(__VLS_ctx.userStore.nombre || "Usuario");
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
    ...{ class: "titulo-2 text-dorado-100" },
});
if (!__VLS_ctx.cargando) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({});
    if (__VLS_ctx.puedeVerForms) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
            ...{ class: "titulo-2 mx-auto text-guinda-100 text-center" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "wrapper mx-auto px-4 py-8 max-w-7xl" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" },
        });
        if (__VLS_ctx.puedeVerLlegada) {
            /** @type {[typeof ProgramaCard, ]} */ ;
            // @ts-ignore
            const __VLS_3 = __VLS_asFunctionalComponent(ProgramaCard, new ProgramaCard({
                to: "/auxilio-escolar/llegada",
                titulo: "Auxilio Escolar",
                descripcion: "Reporte de Llegada",
            }));
            const __VLS_4 = __VLS_3({
                to: "/auxilio-escolar/llegada",
                titulo: "Auxilio Escolar",
                descripcion: "Reporte de Llegada",
            }, ...__VLS_functionalComponentArgsRest(__VLS_3));
        }
        if (__VLS_ctx.puedeVerTermino) {
            /** @type {[typeof ProgramaCard, ]} */ ;
            // @ts-ignore
            const __VLS_6 = __VLS_asFunctionalComponent(ProgramaCard, new ProgramaCard({
                to: "/auxilio-escolar/termino",
                titulo: "Auxilio Escolar",
                descripcion: "Reporte de Término",
            }));
            const __VLS_7 = __VLS_6({
                to: "/auxilio-escolar/termino",
                titulo: "Auxilio Escolar",
                descripcion: "Reporte de Término",
            }, ...__VLS_functionalComponentArgsRest(__VLS_6));
        }
        if (__VLS_ctx.puedeVerFueraDeHorario) {
            /** @type {[typeof ProgramaCard, ]} */ ;
            // @ts-ignore
            const __VLS_9 = __VLS_asFunctionalComponent(ProgramaCard, new ProgramaCard({
                to: "/auxilio-escolar/fueradehorario",
                titulo: "Reporte Fuera de Horario",
                descripcion: "Reporta incidencias fuera de tu jornada.",
            }));
            const __VLS_10 = __VLS_9({
                to: "/auxilio-escolar/fueradehorario",
                titulo: "Reporte Fuera de Horario",
                descripcion: "Reporta incidencias fuera de tu jornada.",
            }, ...__VLS_functionalComponentArgsRest(__VLS_9));
        }
    }
    if (__VLS_ctx.puedeVerVistas === true) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
            ...{ class: "titulo-2 mx-auto text-dorado-100 text-center" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "wrapper mx-auto px-4 py-8 max-w-7xl" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" },
        });
        /** @type {[typeof ProgramaCard, ]} */ ;
        // @ts-ignore
        const __VLS_12 = __VLS_asFunctionalComponent(ProgramaCard, new ProgramaCard({
            to: "/auxilio-escolar/semaforo",
            titulo: "Semáforo",
            descripcion: "Reporte al momento de Auxilio Escolar.",
        }));
        const __VLS_13 = __VLS_12({
            to: "/auxilio-escolar/semaforo",
            titulo: "Semáforo",
            descripcion: "Reporte al momento de Auxilio Escolar.",
        }, ...__VLS_functionalComponentArgsRest(__VLS_12));
        /** @type {[typeof ProgramaCard, ]} */ ;
        // @ts-ignore
        const __VLS_15 = __VLS_asFunctionalComponent(ProgramaCard, new ProgramaCard({
            to: "/auxilio-escolar/historial",
            titulo: "Historial",
            descripcion: "Listado histórico de reportes de Axilio Escolar.",
        }));
        const __VLS_16 = __VLS_15({
            to: "/auxilio-escolar/historial",
            titulo: "Historial",
            descripcion: "Listado histórico de reportes de Axilio Escolar.",
        }, ...__VLS_functionalComponentArgsRest(__VLS_15));
    }
}
else {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "flex justify-center py-10" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
}
/** @type {[typeof Footer, ]} */ ;
// @ts-ignore
const __VLS_18 = __VLS_asFunctionalComponent(Footer, new Footer({
    ...{ class: "mt-auto" },
}));
const __VLS_19 = __VLS_18({
    ...{ class: "mt-auto" },
}, ...__VLS_functionalComponentArgsRest(__VLS_18));
/** @type {__VLS_StyleScopedClasses['min-h-screen']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['py-5']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-5']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-dorado-100']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['wrapper']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['py-8']} */ ;
/** @type {__VLS_StyleScopedClasses['max-w-7xl']} */ ;
/** @type {__VLS_StyleScopedClasses['grid']} */ ;
/** @type {__VLS_StyleScopedClasses['grid-cols-1']} */ ;
/** @type {__VLS_StyleScopedClasses['sm:grid-cols-2']} */ ;
/** @type {__VLS_StyleScopedClasses['lg:grid-cols-3']} */ ;
/** @type {__VLS_StyleScopedClasses['gap-6']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['text-dorado-100']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['wrapper']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['px-4']} */ ;
/** @type {__VLS_StyleScopedClasses['py-8']} */ ;
/** @type {__VLS_StyleScopedClasses['max-w-7xl']} */ ;
/** @type {__VLS_StyleScopedClasses['grid']} */ ;
/** @type {__VLS_StyleScopedClasses['grid-cols-1']} */ ;
/** @type {__VLS_StyleScopedClasses['sm:grid-cols-2']} */ ;
/** @type {__VLS_StyleScopedClasses['lg:grid-cols-3']} */ ;
/** @type {__VLS_StyleScopedClasses['gap-6']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['justify-center']} */ ;
/** @type {__VLS_StyleScopedClasses['py-10']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-auto']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            Header: Header,
            Footer: Footer,
            ProgramaCard: ProgramaCard,
            userStore: userStore,
            saludo: saludo,
            cargando: cargando,
            puedeVerForms: puedeVerForms,
            puedeVerVistas: puedeVerVistas,
            puedeVerLlegada: puedeVerLlegada,
            puedeVerTermino: puedeVerTermino,
            puedeVerFueraDeHorario: puedeVerFueraDeHorario,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
