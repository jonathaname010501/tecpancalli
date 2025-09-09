<script setup>
import Header from '@/components/Header.vue';
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import Modal from "@/components/Modal.vue";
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

// ✅ Estado de modales
const showConfirmModal = ref(false);
const showNoClassesConfirmModal = ref(false); // Modal especial para cuando marcan "No"
const showErrorModal = ref(false);
const showSuccessModal = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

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

    await llegadaStore.verificarEstadoAsistencia();

    if (llegadaStore.registroLlegadaHoy) {
      mostrarError("Ya registraste tu llegada para hoy.");
      setTimeout(() => {
        router.push("/");
      }, 2000);
      return;
    }
  } catch (err) {
    console.error("Error al verificar estado:", err);
    mostrarError("Error al cargar datos. Intenta de nuevo.");
    setTimeout(() => {
      router.push("/");
    }, 2000);
  }
});

// ✅ Manejar coordenadas
const handleCoords = (coords) => {
  console.log('📍 Ubicación actualizada:', coords);
  userLocation.value = coords;
};

// ✅ Mostrar error en modal
const mostrarError = (mensaje) => {
  errorMessage.value = mensaje;
  showErrorModal.value = true;
};

// ✅ Mostrar éxito en modal
const mostrarExito = (mensaje) => {
  successMessage.value = mensaje;
  showSuccessModal.value = true;
};

// ✅ Mostrar modal de confirmación inicial
const mostrarConfirmacion = () => {
  if (hadClasses.value === null) {
    mostrarError('Por favor selecciona si la escuela tuvo clases');
    return;
  }

  if (!userLocation.value) {
    mostrarError('Esperando obtención de ubicación...');
    return;
  }

  // Si marcan "No" tuvo clases, mostrar modal de confirmación especial
  if (hadClasses.value === false) {
    showNoClassesConfirmModal.value = true;
  } else {
    // Si marcan "Sí" tuvo clases, mostrar confirmación normal
    showConfirmModal.value = true;
  }
};

// ✅ Confirmar que "No" tuvo clases
const confirmarNoTuvieronClases = () => {
  showNoClassesConfirmModal.value = false;
  showConfirmModal.value = true; // Ahora mostrar el modal de confirmación normal
};

// ✅ Cancelar la confirmación de "No" tuvo clases
const cancelarNoTuvieronClases = () => {
  showNoClassesConfirmModal.value = false;
};

// ✅ Confirmar registro (después de la confirmación)
const confirmarRegistro = async () => {
  try {
    showConfirmModal.value = false;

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

    mostrarExito('¡Registro exitoso!');
    
    // Redirigir después de mostrar el éxito
    setTimeout(() => {
      router.push('/');
    }, 1500);
  } catch (error) {
    console.error('Error al registrar:', error);
    mostrarError(llegadaStore.error || error.message || 'Error al registrar la asistencia');
  }
};

// ✅ Cancelar registro
const cancelarRegistro = () => {
  showConfirmModal.value = false;
};

// ✅ Cerrar modales
const cerrarConfirmModal = () => {
  showConfirmModal.value = false;
};

const cerrarNoClassesConfirmModal = () => {
  showNoClassesConfirmModal.value = false;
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
  router.push('/');
};

// ✅ Opciones
const options = [
  { label: 'Sí', value: true },
  { label: 'No', value: false }
];
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 max-w-2xl py-8">
      <div class="text-center mb-8 md:mb-12">
        <h1 class="titulo-1 text-guinda-100 mb-4">Llegada</h1>
        <p class="cuerpo-2 text-gris-80">Por favor registra tu llegada.</p>
      </div>

      <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
        <h2 class="titulo-2 text-gris-100 mb-6">¿Tu escuela tuvo clases?</h2>

        <!-- ✅ Radios simples con v-model -->
        <div class="space-y-4 mb-8">
          <label
            v-for="option in options"
            :key="option.value"
            class="block bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors cursor-pointer"
          >
            <input
              type="radio"
              v-model="hadClasses"
              :value="option.value"
              class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2 mr-3"
            />
            <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
          </label>
        </div>

        <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
          <h2 class="subtitulo-1 text-gris-100 mb-6">Ubicación Actual</h2>
          <GeoLocalizacion @coords-updated="handleCoords" />
        </div>

        <div class="text-center mt-8">
          <Boton 
            variante="primario" 
            tamano="grande" 
            @click="mostrarConfirmacion"
            :loading="llegadaStore.loading || userStore.loading"
          >
            {{ (llegadaStore.loading || userStore.loading) ? 'Registrando...' : 'Confirmar Registro' }}
          </Boton>
        </div>
      </div>
    </main>

    <Footer />

    <!-- Modal de Confirmación Especial para "No tuvieron clases" -->
    <Modal
      :mostrar="showNoClassesConfirmModal"
      titulo="Confirmación Importante"
      mensaje="¿Estás seguro de que la escuela NO tuvo clases hoy?"
      tipo="confirmar"
      @confirmar="confirmarNoTuvieronClases"
      @cancelar="cancelarNoTuvieronClases"
      @cerrar="cerrarNoClassesConfirmModal"
    />

    <!-- Modal de Confirmación Normal -->
    <Modal
      :mostrar="showConfirmModal"
      titulo="Confirmar Registro"
      mensaje="¿Estás seguro de que deseas registrar tu llegada?"
      tipo="confirmar"
      :cargando="llegadaStore.loading || userStore.loading"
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