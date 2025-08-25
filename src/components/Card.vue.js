import { computed } from 'vue';
const props = defineProps({
    // Ruta para el RouterLink
    to: {
        type: [String, Object],
        required: true
    },
    // Imagen de fondo opcional
    imagenFondo: {
        type: String,
        default: ''
    },
    // Título y descripción como alternativa a slots (opcional)
    titulo: {
        type: String,
        default: ''
    },
    descripcion: {
        type: String,
        default: ''
    },
    // Nueva prop: disabled
    disabled: {
        type: Boolean,
        default: false
    }
});
// Calcular la ruta final: si está deshabilitado, no navega
const linkTo = computed(() => (props.disabled ? null : props.to));
// Clase condicional para estado deshabilitado
const cardClasses = computed(() => ({
    'opacity-60 cursor-not-allowed pointer-events-none': props.disabled,
    'hover:transform hover:translate-y-[-2px] hover:shadow-lg': !props.disabled
}));
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
// CSS variable injection 
// CSS variable injection end 
const __VLS_0 = {}.RouterLink;
/** @type {[typeof __VLS_components.RouterLink, typeof __VLS_components.RouterLink, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    to: (__VLS_ctx.linkTo),
    custom: true,
}));
const __VLS_2 = __VLS_1({
    to: (__VLS_ctx.linkTo),
    custom: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
{
    const { default: __VLS_thisSlot } = __VLS_3.slots;
    const [{ navigate }] = __VLS_getSlotParams(__VLS_thisSlot);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.disabled ? null : navigate();
            } },
        ...{ class: ([
                'block rounded-md card bg-guinda-100 text-gris-10 shadow-md w-full p-12 mx-auto border border-gris-20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gris-100/50',
                __VLS_ctx.cardClasses
            ]) },
        ...{ style: (__VLS_ctx.imagenFondo
                ? {
                    backgroundImage: `url(${__VLS_ctx.imagenFondo})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    opacity: 0.9
                }
                : {}) },
        role: "link",
        tabindex: (__VLS_ctx.disabled ? -1 : 0),
    });
    if (__VLS_ctx.imagenFondo) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "absolute inset-0 bg-black/30" },
        });
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "relative z-10" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "text-center titulo-1 leading-[var(--titulo-2-leading)] mb-[var(--espacio-16)] font-[var(--font-titulo)] text-white" },
    });
    var __VLS_4 = {};
    (__VLS_ctx.titulo || "Título del Programa Social");
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "text-center mb-[var(--espacio-24)] subtitulo-1 leading-[var(--cuerpo-2-leading)] font-[var(--font-contenido)] text-white" },
    });
    var __VLS_6 = {};
    (__VLS_ctx.descripcion || "Breve descripción de un programa social para los participantes.");
    __VLS_3.slots['' /* empty slot name completion */];
}
var __VLS_3;
/** @type {__VLS_StyleScopedClasses['block']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-md']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['shadow-md']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['p-12']} */ ;
/** @type {__VLS_StyleScopedClasses['mx-auto']} */ ;
/** @type {__VLS_StyleScopedClasses['border']} */ ;
/** @type {__VLS_StyleScopedClasses['border-gris-20']} */ ;
/** @type {__VLS_StyleScopedClasses['transition-all']} */ ;
/** @type {__VLS_StyleScopedClasses['duration-300']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:outline-none']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-2']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-offset-2']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-gris-100/50']} */ ;
/** @type {__VLS_StyleScopedClasses['absolute']} */ ;
/** @type {__VLS_StyleScopedClasses['inset-0']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-black/30']} */ ;
/** @type {__VLS_StyleScopedClasses['relative']} */ ;
/** @type {__VLS_StyleScopedClasses['z-10']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['leading-[var(--titulo-2-leading)]']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-[var(--espacio-16)]']} */ ;
/** @type {__VLS_StyleScopedClasses['font-[var(--font-titulo)]']} */ ;
/** @type {__VLS_StyleScopedClasses['text-white']} */ ;
/** @type {__VLS_StyleScopedClasses['text-center']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-[var(--espacio-24)]']} */ ;
/** @type {__VLS_StyleScopedClasses['subtitulo-1']} */ ;
/** @type {__VLS_StyleScopedClasses['leading-[var(--cuerpo-2-leading)]']} */ ;
/** @type {__VLS_StyleScopedClasses['font-[var(--font-contenido)]']} */ ;
/** @type {__VLS_StyleScopedClasses['text-white']} */ ;
// @ts-ignore
var __VLS_5 = __VLS_4, __VLS_7 = __VLS_6;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            $props: __VLS_makeOptional(props),
            ...props,
            linkTo: linkTo,
            cardClasses: cardClasses,
        };
    },
});
const __VLS_component = (await import('vue')).defineComponent({
    setup() {
        return {
            $props: __VLS_makeOptional(props),
            ...props,
        };
    },
});
export default {};
; /* PartiallyEnd: #4569/main.vue */
