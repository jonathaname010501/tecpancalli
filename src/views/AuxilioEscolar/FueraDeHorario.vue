<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import gestiones from "@/assets/data/gestiones.json";
import incidencias from "@/assets/data/incidencias.json";
import RepeaterSUAC from "@/components/RepeaterSUAC.vue";
import Repeater from "@/components/Repeater.vue";
import Modal from "@/components/Modal.vue";
import { useLlegadaStore } from "@/stores/auxEsc";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";

const router = useRouter();
const llegadaStore = useLlegadaStore();
const userStore = useUserStore();
const authStore = useAuthStore();

// Referencias para los modales
const showModal = ref(false);
const showErrorModal = ref(false);
const showSuccessModal = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

// Opciones para radio buttons
const options = [
  { label: "Sí", value: "true" },
  { label: "No", value: "false" },
];

// Función para resetear el formulario
const resetForm = () => {
  llegadaStore.formDataTermino = {
    gestionesUrbanas: null,
    incidencias: null,
    gestiones: [],
    incidentes: [],
    comunicacion: [],
    ubicacion: null,
    horaTermino: ""
  };
};

// Mostrar modal de error
const mostrarError = (mensaje) => {
  errorMessage.value = mensaje;
  showErrorModal.value = true;
};

// Mostrar modal de éxito
const mostrarExito = (mensaje) => {
  successMessage.value = mensaje;
  showSuccessModal.value = true;
};

// Cerrar modal de error
const cerrarErrorModal = () => {
  showErrorModal.value = false;
  errorMessage.value = '';
};

// Cerrar modal de éxito
const cerrarSuccessModal = () => {
  showSuccessModal.value = false;
  successMessage.value = '';
  router.push("/");
};

// Confirmar en modal de error (Aceptar)
const aceptarError = () => {
  showErrorModal.value = false;
  errorMessage.value = '';
};

// Confirmar en modal de éxito (Aceptar)
const aceptarExito = () => {
  showSuccessModal.value = false;
  successMessage.value = '';
  router.push("/");
};

// Mostrar modal de confirmación
const mostrarConfirmacion = () => {
  // Validaciones previas al modal
  const formData = llegadaStore.formDataTermino;

  if (formData.gestionesUrbanas === null) {
    mostrarError("Por favor indica si hubo gestiones urbanas.");
    return;
  }

  if (formData.incidencias === null) {
    mostrarError("Por favor indica si hubo incidencias.");
    return;
  }

  // Validación: al menos una gestión o incidencia debe estar marcada como "sí"
  if (formData.gestionesUrbanas === "false" && formData.incidencias === "false") {
    mostrarError("Debes indicar al menos una gestión urbana o una incidencia.");
    return;
  }

  // Validaciones para gestiones urbanas
  if (formData.gestionesUrbanas === "true") {
    if (!formData.gestiones || formData.gestiones.length === 0) {
      mostrarError("Debes agregar al menos una gestión urbana.");
      return;
    }

    // Validar que cada gestión tenga datos completos
    const gestionesInvalidas = formData.gestiones.some((gestion) => {
      if (gestion.tieneFolioSUAC) {
        if (!gestion.descripcion) {
          return true;
        }
        const folioRegex = /^SUAC-[0-9]{1,16}$/;
        if (!folioRegex.test(gestion.descripcion)) {
          return true;
        }
      }
      return false;
    });

    if (gestionesInvalidas) {
      mostrarError("Todas las gestiones con folio SUAC deben tener un folio válido (formato: SUAC-<1 a 16 dígitos>).");
      return;
    }
  }

  // Validaciones para incidencias
  if (formData.incidencias === "true") {
    if (!formData.incidentes || formData.incidentes.length === 0) {
      mostrarError("Debes agregar al menos una incidencia.");
      return;
    }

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
  showModal.value = true;
};

// Confirmar registro (después del modal)
const confirmarRegistro = async () => {
  try {
    showModal.value = false;
    await llegadaStore.registrarFueraDeHorario();
    
    // Mostrar mensaje de éxito en modal verde
    mostrarExito("✅ Reporte fuera de horario registrado exitosamente");
    
  } catch (error) {
    console.error("Error al registrar:", error);
    mostrarError(error.message || "Error al registrar el reporte.");
  }
};

// Cancelar registro
const cancelarRegistro = () => {
  showModal.value = false;
};

// Cerrar modal (X)
const cerrarModal = () => {
  showModal.value = false;
};

// Verificar estado al montar
onMounted(async () => {
  try {
    // Resetear el formulario cada vez que se carga la página
    resetForm();

    if (!userStore.id_escuela) {
      await userStore.fetchSchoolData();
    }

    const id_persona = authStore.persona?.id_persona;
    const id_escuela = userStore.id_escuela;

    if (!id_persona) {
      mostrarError("No se encontró id_persona");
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
  } catch (err) {
    console.error("Error:", err);
    mostrarError("Error al cargar datos.");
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
        <h1 class="titulo-1 text-guinda-100 mb-4">Fuera de Horario</h1>
        <p class="cuerpo-2 text-gris-80 mb-5">
          Registra Gestiones Urbanas o Incidencias que ocurrieron fuera de tu jornada.
        </p>
        <p class="cuerpo-1 text-rojo-100">
          Recuerda que este reporte NO sustituye los reportes de tu jornada.
        </p>
      </div>

      <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
        <!-- Gestiones urbanas -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Gestiones urbanas</p>
          <p class="cuerpo-2 text-gris-80">
            Recuerda capturar correctamente el folio SUAC o tus comentarios.
          </p>
          <div
            v-for="option in options"
            :key="option.value"
            class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
          >
            <label class="flex items-center espacio-8 cursor-pointer">
              <input
                type="radio"
                v-model="llegadaStore.formDataTermino.gestionesUrbanas"
                :value="option.value"
                class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
              />
              <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
            </label>
          </div>
        </div>

        <RepeaterSUAC
          v-if="llegadaStore.formDataTermino.gestionesUrbanas === 'true'"
          :options="gestiones"
          :allow-duplicates="true"
          v-model="llegadaStore.formDataTermino.gestiones"
        />

        <!-- Incidencias -->
        <div class="space-y-4 mb-8 mt-5">
          <p class="h2 titulo-2 text-guinda-100">Incidencias</p>
          <p class="cuerpo-2 text-gris-80">
            Incidencias que ocurrieron fuera de tu jornada.
          </p>
          <div
            v-for="option in options"
            :key="option.value"
            class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
          >
            <label class="flex items-center espacio-8 cursor-pointer">
              <input
                type="radio"
                v-model="llegadaStore.formDataTermino.incidencias"
                :value="option.value"
                class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
              />
              <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
            </label>
          </div>
        </div>

        <Repeater
          v-if="llegadaStore.formDataTermino.incidencias === 'true'"
          :options="incidencias"
          :allow-duplicates="false"
          v-model="llegadaStore.formDataTermino.incidentes"
        />

        <div class="text-center mt-8">
          <Boton
            variante="primario"
            tamano="grande"
            @click="mostrarConfirmacion"
            :loading="llegadaStore.loading"
          >
            {{ llegadaStore.loading ? 'Registrando...' : 'Confirmar Registro' }}
          </Boton>
        </div>
      </div>
    </main>

    <Footer />

    <!-- Modal de Confirmación -->
    <Modal
      :mostrar="showModal"
      titulo="Confirmar Registro"
      mensaje="¿Estás seguro de que deseas registrar este reporte fuera de horario? Una vez enviado, no se podrá modificar."
      tipo="confirmar"
      :cargando="llegadaStore.loading"
      @confirmar="confirmarRegistro"
      @cancelar="cancelarRegistro"
      @cerrar="cerrarModal"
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

    <!-- Modal de Éxito (verde) -->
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