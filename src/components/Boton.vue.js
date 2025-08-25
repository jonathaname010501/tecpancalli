const emit = defineEmits(['click']);
const props = defineProps({
    variante: {
        type: String,
        default: 'primario',
        validator: (v) => ['primario', 'secundario', 'terciario', 'peligro', 'exito'].includes(v)
    },
    tamano: {
        type: String,
        default: 'mediano',
        validator: (v) => ['pequeno', 'mediano', 'grande'].includes(v)
    },
    deshabilitado: {
        type: Boolean,
        default: false
    },
    cargando: {
        type: Boolean,
        default: false
    },
    bloque: {
        type: Boolean,
        default: false,
        description: 'Hace que el botón ocupe todo el ancho disponible'
    },
    tipo: {
        type: String,
        default: 'button',
        validator: (v) => ['button', 'submit', 'reset'].includes(v)
    }
});
const manejarClick = (e) => {
    if (!props.deshabilitado && !props.cargando) {
        emit('click', e);
    }
};
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.manejarClick) },
    ...{ class: ([
            'btn',
            `btn--${__VLS_ctx.variante}`,
            `btn--${__VLS_ctx.tamano}`,
            {
                'btn--deshabilitado': __VLS_ctx.deshabilitado,
                'btn--cargando': __VLS_ctx.cargando,
                'btn--bloque': __VLS_ctx.bloque
            }
        ]) },
    disabled: (__VLS_ctx.deshabilitado || __VLS_ctx.cargando),
    'aria-busy': (__VLS_ctx.cargando ? 'true' : 'false'),
    'aria-disabled': (__VLS_ctx.deshabilitado ? 'true' : 'false'),
    type: (__VLS_ctx.tipo),
});
if (__VLS_ctx.cargando) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "btn__cargador" },
        'aria-hidden': "true",
    });
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
    ...{ class: "btn__contenido" },
    ...{ class: ({ 'opacity-0': __VLS_ctx.cargando }) },
});
var __VLS_0 = {};
/** @type {__VLS_StyleScopedClasses['btn']} */ ;
/** @type {__VLS_StyleScopedClasses['btn--deshabilitado']} */ ;
/** @type {__VLS_StyleScopedClasses['btn--cargando']} */ ;
/** @type {__VLS_StyleScopedClasses['btn--bloque']} */ ;
/** @type {__VLS_StyleScopedClasses['btn__cargador']} */ ;
/** @type {__VLS_StyleScopedClasses['btn__contenido']} */ ;
/** @type {__VLS_StyleScopedClasses['opacity-0']} */ ;
// @ts-ignore
var __VLS_1 = __VLS_0;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            $props: __VLS_makeOptional(props),
            ...props,
            $emit: emit,
            manejarClick: manejarClick,
        };
    },
});
const __VLS_component = (await import('vue')).defineComponent({
    setup() {
        return {
            $props: __VLS_makeOptional(props),
            ...props,
            $emit: emit,
        };
    },
});
export default {};
; /* PartiallyEnd: #4569/main.vue */
