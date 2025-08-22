<script setup>
import Header from '@/components/Header.vue';
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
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
      throw new Error("No se encontró id_persona en authStore");
    }

    if (!id_escuela) {
      alert("No tienes escuela asignada.");
      return router.push("/");
    }

    await llegadaStore.verificarEstadoAsistencia();

    if (llegadaStore.registroLlegadaHoy) {
      alert("Ya registraste tu llegada para hoy.");
      return router.push("/");
    }
  } catch (err) {
    console.error("Error al verificar estado:", err);
    alert("Error al cargar datos. Intenta de nuevo.");
    router.push("/");
  }
});

// ✅ Manejar coordenadas
const handleCoords = (coords) => {
  console.log('📍 Ubicación actualizada:', coords);
  userLocation.value = coords;
};

// ✅ Confirmar registro
const confirmar = async () => {
  try {
    if (hadClasses.value === null) {
      alert('Por favor selecciona si la escuela tuvo clases');
      return;
    }

    if (!userLocation.value) {
      alert('Esperando obtención de ubicación...');
      return;
    }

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

    alert('¡Registro exitoso!');
    router.push('/');
  } catch (error) {
    console.error('Error al registrar:', error);
    alert(llegadaStore.error || error.message || 'Error al registrar la asistencia');
  }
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
            @click="confirmar"
            :loading="llegadaStore.loading || userStore.loading"
          >
            {{ (llegadaStore.loading || userStore.loading) ? 'Registrando...' : 'Confirmar Registro' }}
          </Boton>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>