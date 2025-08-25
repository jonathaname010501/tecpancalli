import { ref, watch } from 'vue';
import Boton from './Boton.vue'; // Asegúrate de que la ruta sea correcta
const props = defineProps({
    options: Object,
    allowDuplicates: Boolean,
    modelValue: Array
});
const emit = defineEmits(['update:modelValue']);
const items = ref(props.modelValue?.length ? [...props.modelValue] : [{ tipo: '', descripcion: '' }]);
watch(items, (newItems) => {
    emit('update:modelValue', newItems.filter(item => item.tipo));
}, { deep: true });
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "repeater space-y-4" },
});
for (const [item, index] of __VLS_getVForSourceType((__VLS_ctx.items))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        key: (index),
        ...{ class: "item p-4 border border-gris-40 rounded-[var(--border-radio-4)] bg-gris-10 space-y-3" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.select, __VLS_intrinsicElements.select)({
        value: (item.tipo),
        ...{ class: "w-full p-2 border border-gris-40 rounded-[var(--border-radio-4)] bg-blanco font-[var(--font-contenido)] text-gris-100 focus:ring-2 focus:ring-guinda-100 focus:border-transparent" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
        value: "",
        disabled: true,
        ...{ class: "text-gris-60" },
    });
    for (const [label, value] of __VLS_getVForSourceType((__VLS_ctx.options))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
            key: (value),
            value: (value),
            disabled: (!__VLS_ctx.allowDuplicates && __VLS_ctx.items.some(i => i.tipo === value && i !== item)),
            ...{ class: "text-gris-100" },
        });
        (label);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.textarea, __VLS_intrinsicElements.textarea)({
        value: (item.descripcion),
        placeholder: "Descripción",
        ...{ class: "w-full p-2 border border-gris-40 rounded-[var(--border-radio-4)] bg-blanco font-[var(--font-contenido)] text-gris-100 focus:ring-2 focus:ring-guinda-100 focus:border-transparent min-h-[80px]" },
    });
    if (__VLS_ctx.items.length > 1) {
        /** @type {[typeof Boton, typeof Boton, ]} */ ;
        // @ts-ignore
        const __VLS_0 = __VLS_asFunctionalComponent(Boton, new Boton({
            ...{ 'onClick': {} },
            tipo: "button",
            variante: "peligro",
            tamano: "mediano",
            ...{ class: "mt-2" },
        }));
        const __VLS_1 = __VLS_0({
            ...{ 'onClick': {} },
            tipo: "button",
            variante: "peligro",
            tamano: "mediano",
            ...{ class: "mt-2" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_0));
        let __VLS_3;
        let __VLS_4;
        let __VLS_5;
        const __VLS_6 = {
            onClick: (...[$event]) => {
                if (!(__VLS_ctx.items.length > 1))
                    return;
                __VLS_ctx.items.splice(index, 1);
            }
        };
        __VLS_2.slots.default;
        var __VLS_2;
    }
}
/** @type {[typeof Boton, typeof Boton, ]} */ ;
// @ts-ignore
const __VLS_7 = __VLS_asFunctionalComponent(Boton, new Boton({
    ...{ 'onClick': {} },
    tipo: "button",
    variante: "exito",
    tamano: "mediano",
    deshabilitado: (!__VLS_ctx.allowDuplicates && __VLS_ctx.items.length >= Object.keys(__VLS_ctx.options).length),
}));
const __VLS_8 = __VLS_7({
    ...{ 'onClick': {} },
    tipo: "button",
    variante: "exito",
    tamano: "mediano",
    deshabilitado: (!__VLS_ctx.allowDuplicates && __VLS_ctx.items.length >= Object.keys(__VLS_ctx.options).length),
}, ...__VLS_functionalComponentArgsRest(__VLS_7));
let __VLS_10;
let __VLS_11;
let __VLS_12;
const __VLS_13 = {
    onClick: (...[$event]) => {
        __VLS_ctx.items.push({ tipo: '', descripcion: '' });
    }
};
__VLS_9.slots.default;
var __VLS_9;
/** @type {__VLS_StyleScopedClasses['repeater']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-4']} */ ;
/** @type {__VLS_StyleScopedClasses['item']} */ ;
/** @type {__VLS_StyleScopedClasses['p-4']} */ ;
/** @type {__VLS_StyleScopedClasses['border']} */ ;
/** @type {__VLS_StyleScopedClasses['border-gris-40']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-[var(--border-radio-4)]']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-3']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['p-2']} */ ;
/** @type {__VLS_StyleScopedClasses['border']} */ ;
/** @type {__VLS_StyleScopedClasses['border-gris-40']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-[var(--border-radio-4)]']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-blanco']} */ ;
/** @type {__VLS_StyleScopedClasses['font-[var(--font-contenido)]']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-2']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:border-transparent']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-60']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['w-full']} */ ;
/** @type {__VLS_StyleScopedClasses['p-2']} */ ;
/** @type {__VLS_StyleScopedClasses['border']} */ ;
/** @type {__VLS_StyleScopedClasses['border-gris-40']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded-[var(--border-radio-4)]']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-blanco']} */ ;
/** @type {__VLS_StyleScopedClasses['font-[var(--font-contenido)]']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-2']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:border-transparent']} */ ;
/** @type {__VLS_StyleScopedClasses['min-h-[80px]']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-2']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            $props: __VLS_makeOptional(props),
            ...props,
            $emit: emit,
            Boton: Boton,
            items: items,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {
            $props: __VLS_makeOptional(props),
            ...props,
            $emit: emit,
        };
    },
});
; /* PartiallyEnd: #4569/main.vue */
