import Header from "../components/Header.vue";
import Footer from "../components/Footer.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { onMounted } from "vue";
import casas from "@/assets/data/casas.json";
const authStore = useAuthStore();
const userStore = useUserStore();
onMounted(async () => {
    if (authStore.checkAuth()) {
        await userStore.fetchUserData();
        await userStore.fetchModules();
    }
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {[typeof Header, ]} */ ;
// @ts-ignore
const __VLS_0 = __VLS_asFunctionalComponent(Header, new Header({
    variante: "normal",
}));
const __VLS_1 = __VLS_0({
    variante: "normal",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "min-h-screen flex flex-col" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
    ...{ class: "flex-grow mx-auto px-[var(--espacio-16)] py-[var(--espacio-24)] w-full max-w-7xl space-y-[var(--espacio-24)]" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({
    ...{ class: "text-center titulo-1 mb-[var(--espacio-24)] text-guinda-100" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "m-3 card gap-5 sombra" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "rounded-t mx-auto bg-gris-10 text-marfil p-5" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "grid grid-cols-2" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "bg-white w-70 rounded h-[95%]" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.img)({
    src: "../assets//icons/logo-cdmx-vertical.svg",
    alt: "Logotipo de la CDMX vertical",
    ...{ class: "w-80" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "mx-auto bg-guinda-100 text-marfil p-5 text-center" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({
    ...{ class: "titulo-1" },
});
(__VLS_ctx.userStore.nombre);
__VLS_asFunctionalElement(__VLS_intrinsicElements.br)({});
(__VLS_ctx.userStore.pap);
(__VLS_ctx.userStore.sap);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "mx-auto bg-dorado-100 text-marfil p-5 text-center" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
    ...{ class: "titulo-2" },
});
(__VLS_ctx.userStore.casa ? (__VLS_ctx.casas.find(c => c.id_casa === __VLS_ctx.userStore.casa)?.nombre_completo || "CIUDAD DE MÉXICO") : "CIUDAD DE MÉXICO");
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "rounded-b mx-auto bg-gris-10 text-guinda-100 p-5 text-center" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({
    ...{ class: "titulo-2" },
});
(__VLS_ctx.userStore.telefono ? __VLS_ctx.userStore.telefono : "S/N");
if (__VLS_ctx.userStore.nombre_escuela) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "rounded-b mx-auto bg-guinda-100 text-gris-10 p-5 text-center" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
        ...{ class: "cuerpo-2" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({
        ...{ class: "titulo-2" },
    });
    (__VLS_ctx.userStore.nombre_escuela);
}
/** @type {[typeof Footer, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(Footer, new Footer({
    ...{ class: "mt-auto" },
}));
const __VLS_4 = __VLS_3({
    ...{ class: "mt-auto" },
}, ...__VLS_functionalComponentArgsRest(__VLS_3));
/** @type {__VLS_StyleScopedClasses['min-h-screen']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-col']} */ ;
/** @type {__VLS_StyleScopedClasses['flex-grow']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['px-[var(--espacio-16)]']} */ ;
/** @type {__VLS_StyleScopedClasses['py-[var(--espacio-24)]']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['max-w-7xl']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-[var(--espacio-24)]']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-[var(--espacio-24)]']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['m-3']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['gap-5']} */ ;
/** @type {__VLS_StyleScopedClasses['sombra']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-t']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['text-marfil']} */ ;
/** @type {__VLS_StyleScopedClasses['p-5']} */ ;
/** @type {__VLS_StyleScopedClasses['grid']} */ ;
/** @type {__VLS_StyleScopedClasses['grid-cols-2']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-white']} */ ;
/** @type {__VLS_StyleScopedClasses['w-70']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded']} */ ;
/** @type {__VLS_StyleScopedClasses['h-[95%]']} */ ;
/** @type {__VLS_StyleScopedClasses['w-80']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['text-marfil']} */ ;
/** @type {__VLS_StyleScopedClasses['p-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-dorado-100']} */ ;
/** @type {__VLS_StyleScopedClasses['text-marfil']} */ ;
/** @type {__VLS_StyleScopedClasses['p-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-b']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['p-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-b']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['p-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-auto']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            Header: Header,
            Footer: Footer,
            casas: casas,
            userStore: userStore,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
