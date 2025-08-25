import { onMounted } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import { Field } from "vee-validate";
import gestiones from "@/assets/data/gestiones.json";
import incidencias from "@/assets/data/incidencias.json";
import comunicaciones from "@/assets/data/comunicaciones.json";
import Repeater from "@/components/Repeater.vue";
import VueTimepicker from "vue3-timepicker";
import "vue3-timepicker/dist/VueTimepicker.css";
import { useLlegadaStore } from "@/stores/auxEsc";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
const router = useRouter();
const llegadaStore = useLlegadaStore();
const userStore = useUserStore();
const authStore = useAuthStore();
// Opciones para radio buttons
const options = [
    { label: "Sí", value: "true" },
    { label: "No", value: "false" },
];
// Manejo de coordenadas
const handleCoords = (coords) => {
    console.log("📍 Coordenadas recibidas:", coords);
    llegadaStore.formDataTermino.ubicacion = coords;
};
const updateGestionesSelection = (value) => {
    llegadaStore.formDataTermino.gestionesUrbanas = value; // true/false
    if (!value) {
        llegadaStore.formDataTermino.gestiones = [];
    }
};
const updateIncidenciasSelection = (value) => {
    llegadaStore.formDataTermino.incidencias = value; // true/false
    if (!value) {
        llegadaStore.formDataTermino.incidentes = [];
    }
};
// ✅ Actualizar comunicación con personas (convertir a número)
const toggleComunicacion = (value) => {
    const comunicacion = llegadaStore.formDataTermino.comunicacion;
    const numValue = Number(value); // ✅ Convertir string a número
    const index = comunicacion.indexOf(numValue);
    if (index === -1) {
        comunicacion.push(numValue);
    }
    else {
        comunicacion.splice(index, 1);
    }
};
// Confirmar registro de término
const confirmar = async () => {
    try {
        const formData = llegadaStore.formDataTermino;
        const hora = formData.horaTermino;
        const horaValor = typeof hora === "string" ? hora : hora?.data?.displayTime;
        if (!horaValor || !horaValor.trim()) {
            alert("Por favor selecciona la hora de salida.");
            return;
        }
        if (!formData.ubicacion) {
            alert("No se pudo obtener tu ubicación. Inténtalo de nuevo.");
            return;
        }
        if (formData.gestionesUrbanas === null) {
            alert("Por favor indica si hubo gestiones urbanas.");
            return;
        }
        if (formData.incidencias === null) {
            alert("Por favor indica si hubo incidencias.");
            return;
        }
        await llegadaStore.registrarTermino();
        alert("✅ Registro de término exitoso");
        router.push("/");
    }
    catch (error) {
        console.error("Error al registrar término:", error);
        alert(error.message || "No se pudo registrar el término. Intenta de nuevo.");
    }
};
// Verificar estado al montar
onMounted(async () => {
    try {
        // Asegurar datos del usuario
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
        // Verificar estado
        await llegadaStore.verificarEstadoAsistencia();
        // Validaciones
        if (!llegadaStore.registroLlegadaHoy) {
            alert("Primero debes registrar tu llegada.");
            return router.push("/");
        }
        if (!llegadaStore.tuvoClases) {
            alert("No hubo clases, no puedes registrar término.");
            return router.push("/");
        }
        if (llegadaStore.registroTerminoHoy) {
            alert("Ya has registrado tu término para hoy.");
            return router.push("/");
        }
    }
    catch (err) {
        console.error("Error al verificar estado:", err);
        alert("Error al verificar estado. Intenta de nuevo.");
        router.push("/");
    }
});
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
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "space-y-4 mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "h2 titulo-2 text-guinda-100" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "cuerpo-2 text-gris-80" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "cuerpo-3 text-gris-80" },
});
const __VLS_3 = {}.VueTimepicker;
/** @type {[typeof __VLS_components.VueTimepicker, ]} */ ;
// @ts-ignore
const __VLS_4 = __VLS_asFunctionalComponent(__VLS_3, new __VLS_3({
    modelValue: (__VLS_ctx.llegadaStore.formDataTermino.horaTermino),
    format: "HH:mm",
    minuteInterval: "10",
}));
const __VLS_5 = __VLS_4({
    modelValue: (__VLS_ctx.llegadaStore.formDataTermino.horaTermino),
    format: "HH:mm",
    minuteInterval: "10",
}, ...__VLS_functionalComponentArgsRest(__VLS_4));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "space-y-4 mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "h2 titulo-2 text-guinda-100" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "cuerpo-2 text-gris-80" },
});
for (const [option] of __VLS_getVForSourceType((__VLS_ctx.options))) {
    const __VLS_7 = {}.Field;
    /** @type {[typeof __VLS_components.Field, typeof __VLS_components.Field, ]} */ ;
    // @ts-ignore
    const __VLS_8 = __VLS_asFunctionalComponent(__VLS_7, new __VLS_7({
        ...{ 'onChange': {} },
        key: (option.value),
        name: "gestionesUrbanas",
        type: "radio",
        value: (option.value),
    }));
    const __VLS_9 = __VLS_8({
        ...{ 'onChange': {} },
        key: (option.value),
        name: "gestionesUrbanas",
        type: "radio",
        value: (option.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_8));
    let __VLS_11;
    let __VLS_12;
    let __VLS_13;
    const __VLS_14 = {
        onChange: (...[$event]) => {
            __VLS_ctx.updateGestionesSelection(option.value);
        }
    };
    {
        const { default: __VLS_thisSlot } = __VLS_10.slots;
        const [{ field }] = __VLS_getSlotParams(__VLS_thisSlot);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
            ...{ class: "flex items-center espacio-8 cursor-pointer" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
            ...(field),
            type: "radio",
            ...{ class: "form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: "cuerpo-2 text-gris-100" },
        });
        (option.label);
        __VLS_10.slots['' /* empty slot name completion */];
    }
    var __VLS_10;
}
if (__VLS_ctx.llegadaStore.formDataTermino.gestionesUrbanas === 'true') {
    /** @type {[typeof Repeater, ]} */ ;
    // @ts-ignore
    const __VLS_15 = __VLS_asFunctionalComponent(Repeater, new Repeater({
        options: (__VLS_ctx.gestiones),
        allowDuplicates: (true),
        modelValue: (__VLS_ctx.llegadaStore.formDataTermino.gestiones),
    }));
    const __VLS_16 = __VLS_15({
        options: (__VLS_ctx.gestiones),
        allowDuplicates: (true),
        modelValue: (__VLS_ctx.llegadaStore.formDataTermino.gestiones),
    }, ...__VLS_functionalComponentArgsRest(__VLS_15));
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "space-y-4 mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "h2 titulo-2 text-guinda-100" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "cuerpo-2 text-gris-80" },
});
for (const [option] of __VLS_getVForSourceType((__VLS_ctx.options))) {
    const __VLS_18 = {}.Field;
    /** @type {[typeof __VLS_components.Field, typeof __VLS_components.Field, ]} */ ;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent(__VLS_18, new __VLS_18({
        ...{ 'onChange': {} },
        key: (option.value),
        name: "incidencias",
        type: "radio",
        value: (option.value),
    }));
    const __VLS_20 = __VLS_19({
        ...{ 'onChange': {} },
        key: (option.value),
        name: "incidencias",
        type: "radio",
        value: (option.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_19));
    let __VLS_22;
    let __VLS_23;
    let __VLS_24;
    const __VLS_25 = {
        onChange: (...[$event]) => {
            __VLS_ctx.updateIncidenciasSelection(option.value);
        }
    };
    {
        const { default: __VLS_thisSlot } = __VLS_21.slots;
        const [{ field }] = __VLS_getSlotParams(__VLS_thisSlot);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
            ...{ class: "flex items-center espacio-8 cursor-pointer" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
            ...(field),
            type: "radio",
            ...{ class: "form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: "cuerpo-2 text-gris-100" },
        });
        (option.label);
        __VLS_21.slots['' /* empty slot name completion */];
    }
    var __VLS_21;
}
if (__VLS_ctx.llegadaStore.formDataTermino.incidencias === 'true') {
    /** @type {[typeof Repeater, ]} */ ;
    // @ts-ignore
    const __VLS_26 = __VLS_asFunctionalComponent(Repeater, new Repeater({
        options: (__VLS_ctx.incidencias),
        allowDuplicates: (false),
        modelValue: (__VLS_ctx.llegadaStore.formDataTermino.incidentes),
    }));
    const __VLS_27 = __VLS_26({
        options: (__VLS_ctx.incidencias),
        allowDuplicates: (false),
        modelValue: (__VLS_ctx.llegadaStore.formDataTermino.incidentes),
    }, ...__VLS_functionalComponentArgsRest(__VLS_26));
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "space-y-4 mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "h2 titulo-2 text-guinda-100" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "cuerpo-2 text-gris-80" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "space-y-2" },
});
for (const [label, value] of __VLS_getVForSourceType((__VLS_ctx.comunicaciones))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        key: (value),
        ...{ class: "bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
        ...{ class: "flex items-center espacio-8 cursor-pointer" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        ...{ onChange: (...[$event]) => {
                __VLS_ctx.toggleComunicacion(value);
            } },
        type: "checkbox",
        value: (value),
        checked: (__VLS_ctx.llegadaStore.formDataTermino.comunicacion.includes(Number(value))),
        ...{ class: "form-checkbox h-5 w-5 text-guinda-100 rounded focus:ring-guinda-100 border-2" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "cuerpo-2 text-gris-100 ml-2" },
    });
    (label);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "bg-marfil border-radio-4 sombra p-6 mb-8" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
    ...{ class: "subtitulo-1 text-gris-100 mb-6" },
});
/** @type {[typeof GeoLocalizacion, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(GeoLocalizacion, new GeoLocalizacion({
    ...{ 'onCoordsUpdated': {} },
}));
const __VLS_30 = __VLS_29({
    ...{ 'onCoordsUpdated': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
let __VLS_32;
let __VLS_33;
let __VLS_34;
const __VLS_35 = {
    onCoordsUpdated: (__VLS_ctx.handleCoords)
};
var __VLS_31;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "text-center mt-8" },
});
/** @type {[typeof Boton, typeof Boton, ]} */ ;
// @ts-ignore
const __VLS_36 = __VLS_asFunctionalComponent(Boton, new Boton({
    ...{ 'onClick': {} },
    variante: "primario",
    tamano: "grande",
    loading: (__VLS_ctx.llegadaStore.loading),
}));
const __VLS_37 = __VLS_36({
    ...{ 'onClick': {} },
    variante: "primario",
    tamano: "grande",
    loading: (__VLS_ctx.llegadaStore.loading),
}, ...__VLS_functionalComponentArgsRest(__VLS_36));
let __VLS_39;
let __VLS_40;
let __VLS_41;
const __VLS_42 = {
    onClick: (__VLS_ctx.confirmar)
};
__VLS_38.slots.default;
(__VLS_ctx.llegadaStore.loading ? 'Registrando...' : 'Confirmar Registro');
var __VLS_38;
/** @type {[typeof Footer, ]} */ ;
// @ts-ignore
const __VLS_43 = __VLS_asFunctionalComponent(Footer, new Footer({}));
const __VLS_44 = __VLS_43({}, ...__VLS_functionalComponentArgsRest(__VLS_43));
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
/** @type {__VLS_StyleScopedClasses['space-y-4']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['h2']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-3']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-4']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['h2']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-white']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['p-4']} */ ;
/** @type {__VLS_StyleScopedClasses['hover:bg-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['transition-colors']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['items-center']} */ ;
/** @type {__VLS_StyleScopedClasses['espacio-8']} */ ;
/** @type {__VLS_StyleScopedClasses['cursor-pointer']} */ ;
/** @type {__VLS_StyleScopedClasses['form-radio']} */ ;
/** @type {__VLS_StyleScopedClasses['h-5']} */ ;
/** @type {__VLS_StyleScopedClasses['w-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['border-2']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-4']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['h2']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-white']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['p-4']} */ ;
/** @type {__VLS_StyleScopedClasses['hover:bg-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['transition-colors']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['items-center']} */ ;
/** @type {__VLS_StyleScopedClasses['espacio-8']} */ ;
/** @type {__VLS_StyleScopedClasses['cursor-pointer']} */ ;
/** @type {__VLS_StyleScopedClasses['form-radio']} */ ;
/** @type {__VLS_StyleScopedClasses['h-5']} */ ;
/** @type {__VLS_StyleScopedClasses['w-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['border-2']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-4']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-8']} */ ;
/** @type {__VLS_StyleScopedClasses['h2']} */ ;
/** @type {__VLS_StyleScopedClasses['titulo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-80']} */ ;
/** @type {__VLS_StyleScopedClasses['space-y-2']} */ ;
/** @type {__VLS_StyleScopedClasses['bg-white']} */ ;
/** @type {__VLS_StyleScopedClasses['border-radio-4']} */ ;
/** @type {__VLS_StyleScopedClasses['p-4']} */ ;
/** @type {__VLS_StyleScopedClasses['hover:bg-gris-10']} */ ;
/** @type {__VLS_StyleScopedClasses['transition-colors']} */ ;
/** @type {__VLS_StyleScopedClasses['flex']} */ ;
/** @type {__VLS_StyleScopedClasses['items-center']} */ ;
/** @type {__VLS_StyleScopedClasses['espacio-8']} */ ;
/** @type {__VLS_StyleScopedClasses['cursor-pointer']} */ ;
/** @type {__VLS_StyleScopedClasses['form-checkbox']} */ ;
/** @type {__VLS_StyleScopedClasses['h-5']} */ ;
/** @type {__VLS_StyleScopedClasses['w-5']} */ ;
/** @type {__VLS_StyleScopedClasses['text-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['rounded']} */ ;
/** @type {__VLS_StyleScopedClasses['focus:ring-guinda-100']} */ ;
/** @type {__VLS_StyleScopedClasses['border-2']} */ ;
/** @type {__VLS_StyleScopedClasses['cuerpo-2']} */ ;
/** @type {__VLS_StyleScopedClasses['text-gris-100']} */ ;
/** @type {__VLS_StyleScopedClasses['ml-2']} */ ;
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
            Field: Field,
            gestiones: gestiones,
            incidencias: incidencias,
            comunicaciones: comunicaciones,
            Repeater: Repeater,
            VueTimepicker: VueTimepicker,
            llegadaStore: llegadaStore,
            options: options,
            handleCoords: handleCoords,
            updateGestionesSelection: updateGestionesSelection,
            updateIncidenciasSelection: updateIncidenciasSelection,
            toggleComunicacion: toggleComunicacion,
            confirmar: confirmar,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
