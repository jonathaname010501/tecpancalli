<script setup>
import { onMounted, ref, computed } from "vue";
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
import RepeaterSUAC from "@/components/RepeaterSUAC.vue";
import VueTimepicker from "vue3-timepicker";
import "vue3-timepicker/dist/VueTimepicker.css";
import Modal from "@/components/Modal.vue";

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

// Estado de modales
const showConfirmModal = ref(false);
const showErrorModal = ref(false);
const showSuccessModal = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

// Función para resetear el formulario
const resetForm = () => {
  llegadaStore.formDataTermino = {
    horaTermino: "",
    ubicacion: null,
    gestionesUrbanas: null,
    gestiones: [],
    incidencias: null,
    incidentes: [],
    comunicacion: []
  };
};

// Manejo de coordenadas
const handleCoords = (coords) => {
  console.log("📍 Coordenadas recibidas:", coords);
  llegadaStore.formDataTermino.ubicacion = coords;
};

const updateGestionesSelection = (value) => {
  llegadaStore.formDataTermino.gestionesUrbanas = value;
  if (!value) {
    llegadaStore.formDataTermino.gestiones = [];
  }
};

const updateIncidenciasSelection = (value) => {
  llegadaStore.formDataTermino.incidencias = value;
  if (!value) {
    llegadaStore.formDataTermino.incidentes = [];
  }
};

const toggleComunicacion = (value) => {
  const comunicacion = llegadaStore.formDataTermino.comunicacion;
  const numValue = Number(value);

  const index = comunicacion.indexOf(numValue);
  if (index === -1) {
    comunicacion.push(numValue);
  } else {
    comunicacion.splice(index, 1);
  }
};

// Computadas para el resumen
const resumenGestiones = computed(() => {
  if (llegadaStore.formDataTermino.gestionesUrbanas === "true") {
    const count = llegadaStore.formDataTermino.gestiones?.length || 0;
    return `Sí (${count} gestion${count !== 1 ? 'es' : ''})`;
  } else if (llegadaStore.formDataTermino.gestionesUrbanas === "false") {
    return "No";
  }
  return "No especificado";
});

const resumenIncidencias = computed(() => {
  if (llegadaStore.formDataTermino.incidencias === "true") {
    const count = llegadaStore.formDataTermino.incidentes?.length || 0;
    return `Sí (${count} incidencia${count !== 1 ? 's' : ''})`;
  } else if (llegadaStore.formDataTermino.incidencias === "false") {
    return "No";
  }
  return "No especificado";
});

// Computada para el mensaje de resumen formateado
const mensajeResumen = computed(() => {
  return `¿Estás seguro de que deseas registrar tu término?\n\n` +
         `Resumen:\n` +
         `• Gestiones urbanas: ${resumenGestiones.value}\n` +
         `• Incidencias: ${resumenIncidencias.value}`;
});

// Mostrar error en modal
const mostrarError = (mensaje) => {
  errorMessage.value = mensaje;
  showErrorModal.value = true;
};

// Mostrar éxito en modal
const mostrarExito = (mensaje) => {
  successMessage.value = mensaje;
  showSuccessModal.value = true;
};

// Mostrar modal de confirmación con resumen
const mostrarConfirmacion = () => {
  try {
    const formData = llegadaStore.formDataTermino;
    const hora = formData.horaTermino;
    const horaValor = typeof hora === "string" ? hora : hora?.data?.displayTime;

    // Validación de hora
    if (!horaValor || !horaValor.trim()) {
      mostrarError("Por favor selecciona la hora de salida.");
      return;
    }

    // Validación de ubicación
    if (!formData.ubicacion) {
      mostrarError("No se pudo obtener tu ubicación. Inténtalo de nuevo.");
      return;
    }

    // Validación de gestiones urbanas
    if (formData.gestionesUrbanas === null) {
      mostrarError("Por favor indica si hubo gestiones urbanas.");
      return;
    }

    // Validación de incidencias
    if (formData.incidencias === null) {
      mostrarError("Por favor indica si hubo incidencias.");
      return;
    }

    // Validación de gestiones urbanas - CORREGIDA Y COMPLETA
    if (formData.gestionesUrbanas === "true") {
      // Validar que haya al menos una gestión
      if (!formData.gestiones || formData.gestiones.length === 0) {
        mostrarError("Debes agregar al menos una gestión urbana.");
        return;
      }

      // Validar que cada gestión tenga datos completos
      const gestionesInvalidas = formData.gestiones.some((gestion) => {
        // Si tiene folio SUAC activo, debe tener un folio válido
        if (gestion.tieneFolioSUAC) {
          if (!gestion.descripcion) {
            return true; // Falta el folio
          }
          // Validar formato del folio SUAC (debe tener al menos 1 dígito)
          const folioRegex = /^SUAC-[0-9]{1,16}$/;
          if (!folioRegex.test(gestion.descripcion)) {
            return true; // Formato inválido
          }
        }
        return false;
      });

      if (gestionesInvalidas) {
        mostrarError(
          "Todas las gestiones con folio SUAC deben tener un folio válido (formato: SUAC-<1 a 16 dígitos>)."
        );
        return;
      }
    }

    // Validaciones condicionales para incidencias
    if (formData.incidencias === "true") {
      // Validar que haya al menos una incidencia
      if (!formData.incidentes || formData.incidentes.length === 0) {
        mostrarError("Debes agregar al menos una incidencia.");
        return;
      }

      // Validar que cada incidencia tenga tipo y descripción
      const incidenciasInvalidas = formData.incidentes.some((incidente) => {
        return (
          !incidente.tipo ||
          !incidente.descripcion ||
          incidente.descripcion.trim() === ""
        );
      });

      if (incidenciasInvalidas) {
        mostrarError("Todas las incidencias deben tener un tipo y una descripción.");
        return;
      }
    }

    // Si todas las validaciones pasan, mostrar el modal de confirmación
    showConfirmModal.value = true;
  } catch (error) {
    console.error("Error en validación:", error);
    mostrarError("Error en la validación del formulario.");
  }
};

// Confirmar registro (después del modal)
const confirmarRegistro = async () => {
  try {
    showConfirmModal.value = false;

    // Si todas las validaciones pasan, registrar el término
    await llegadaStore.registrarTermino();

    mostrarExito("✅ Registro de término exitoso");
    
    // Redirigir después de mostrar el éxito
    setTimeout(() => {
      router.push("/inicio");
    }, 1500);
  } catch (error) {
    console.error("Error al registrar término:", error);
    mostrarError(error.message || "No se pudo registrar el término. Intenta de nuevo.");
  }
};

// Cancelar registro
const cancelarRegistro = () => {
  showConfirmModal.value = false;
};

// Cerrar modales
const cerrarConfirmModal = () => {
  showConfirmModal.value = false;
};

const cerrarErrorModal = () => {
  showErrorModal.value = false;
  errorMessage.value = '';
};

const cerrarSuccessModal = () => {
  showSuccessModal.value = false;
  successMessage.value = '';
};

const aceptarError = () => {
  showErrorModal.value = false;
  errorMessage.value = '';
};

const aceptarExito = () => {
  showSuccessModal.value = false;
  successMessage.value = '';
  router.push("/inicio");
};

// Verificar estado al montar
onMounted(async () => {
  try {
    // Resetear el formulario cada vez que se carga la página
    resetForm();

    // Asegurar datos del usuario
    if (!userStore.id_escuela) {
      await userStore.fetchSchoolData();
      console.log("✅ id_escuela cargado:", userStore.id_escuela);
    }

    const id_persona = authStore.persona?.id_persona;
    const id_escuela = userStore.id_escuela;

    if (!id_persona) {
      mostrarError("No se encontró id_persona en authStore");
      setTimeout(() => {
        router.push("/");
      }, 2000);
      return;
    }

    if (!id_escuela) {
      mostrarError("No tienes escuela asignada.");
      setTimeout(() => {
        router.push("/");
      }, 2000);
      return;
    }

    // Verificar estado
    await llegadaStore.verificarEstadoAsistencia();

    // Validaciones
    if (!llegadaStore.registroLlegadaHoy) {
      mostrarError("Primero debes registrar tu llegada.");
      setTimeout(() => {
        router.push("/");
      }, 2000);
      return;
    }

    if (!llegadaStore.tuvoClases) {
      mostrarError("No hubo clases, no puedes registrar término.");
      setTimeout(() => {
        router.push("/");
      }, 2000);
      return;
    }

    if (llegadaStore.registroTerminoHoy) {
      mostrarError("Ya has registrado tu término para hoy.");
      setTimeout(() => {
        router.push("/");
      }, 2000);
      return;
    }
  } catch (err) {
    console.error("Error al verificar estado:", err);
    mostrarError("Error al verificar estado. Intenta de nuevo.");
    setTimeout(() => {
      router.push("/");
    }, 2000);
  }
});
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 max-w-2xl py-8">
      <div class="text-center mb-8 md:mb-12">
        <h1 class="titulo-1 text-guinda-100 mb-4">Término</h1>
        <p class="cuerpo-2 text-gris-80">Por favor registra tu salida.</p>
      </div>

      <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
        <!-- Hora de salida -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Hora de salida</p>
          <p class="cuerpo-2 text-gris-80">
            Registra la hora en la que terminaste tu jornada.
          </p>
          <p class="cuerpo-3 text-gris-80">
            Formato 24 horas, intervalos de 10 minutos.
          </p>
          <VueTimepicker
            v-model="llegadaStore.formDataTermino.horaTermino"
            format="HH:mm"
            minute-interval="10"
          />
        </div>

        <!-- Gestiones urbanas -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Gestiones urbanas</p>
          <p class="cuerpo-2 text-gris-80">
            Recuerda capturar correctamente el folio SUAC o tus comentarios.
          </p>
          <Field
            v-for="option in options"
            :key="option.value"
            name="gestionesUrbanas"
            type="radio"
            :value="option.value"
            v-slot="{ field }"
            @change="updateGestionesSelection(option.value)"
          >
            <div
              class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
            >
              <label class="flex items-center espacio-8 cursor-pointer">
                <input
                  v-bind="field"
                  type="radio"
                  class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
                />
                <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
              </label>
            </div>
          </Field>

          <RepeaterSUAC
            v-if="llegadaStore.formDataTermino.gestionesUrbanas === 'true'"
            :options="gestiones"
            :allow-duplicates="true"
            v-model="llegadaStore.formDataTermino.gestiones"
          />
        </div>

        <!-- Incidencias -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Incidencias</p>
          <p class="cuerpo-2 text-gris-80">
            Situaciones que ocurrieron durante tu jornada.
          </p>
          <Field
            v-for="option in options"
            :key="option.value"
            name="incidencias"
            type="radio"
            :value="option.value"
            v-slot="{ field }"
            @change="updateIncidenciasSelection(option.value)"
          >
            <div
              class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
            >
              <label class="flex items-center espacio-8 cursor-pointer">
                <input
                  v-bind="field"
                  type="radio"
                  class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
                />
                <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
              </label>
            </div>
          </Field>

          <Repeater
            v-if="llegadaStore.formDataTermino.incidencias === 'true'"
            :options="incidencias"
            :allow-duplicates="false"
            v-model="llegadaStore.formDataTermino.incidentes"
          />
        </div>

        <!-- Comunicación con la comunidad -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">
            Comunicación con la comunidad
          </p>
          <p class="cuerpo-2 text-gris-80">
            Selecciona a las personas con las que mantuviste comunicación
            durante tu jornada.
          </p>
          <div class="space-y-2">
            <div
              v-for="(label, value) in comunicaciones"
              :key="value"
              class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
            >
              <label class="flex items-center espacio-8 cursor-pointer">
                <input
                  type="checkbox"
                  :value="value"
                  :checked="
                    llegadaStore.formDataTermino.comunicacion.includes(
                      Number(value)
                    )
                  "
                  @change="toggleComunicacion(value)"
                  class="form-checkbox h-5 w-5 text-guinda-100 rounded focus:ring-guinda-100 border-2"
                />
                <span class="cuerpo-2 text-gris-100 ml-2">{{ label }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- Ubicación -->
        <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
          <h2 class="subtitulo-1 text-gris-100 mb-6">Ubicación Actual</h2>
          <GeoLocalizacion @coords-updated="handleCoords" />
        </div>

        <div class="text-center mt-8">
          <Boton
            variante="primario"
            tamano="grande"
            @click="mostrarConfirmacion"
            :loading="llegadaStore.loading"
          >
            {{ llegadaStore.loading ? "Registrando..." : "Confirmar Registro" }}
          </Boton>
        </div>
      </div>
    </main>

    <Footer />

    <!-- Modal de Confirmación con Resumen -->
    <Modal
      :mostrar="showConfirmModal"
      titulo="Confirmar Registro"
      :mensaje="mensajeResumen"
      tipo="confirmar"
      :cargando="llegadaStore.loading"
      @confirmar="confirmarRegistro"
      @cancelar="cancelarRegistro"
      @cerrar="cerrarConfirmModal"
    />

    <!-- Modal de Error -->
    <Modal
      :mostrar="showErrorModal"
      titulo="Error"
      :mensaje="errorMessage"
      tipo="alerta"
      @confirmar="aceptarError"
      @cerrar="cerrarErrorModal"
    />

    <!-- Modal de Éxito -->
    <Modal
      :mostrar="showSuccessModal"
      titulo="¡Éxito!"
      :mensaje="successMessage"
      tipo="informacion"
      @confirmar="aceptarExito"
      @cerrar="cerrarSuccessModal"
    />
  </div>
</template>