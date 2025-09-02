<!-- BovedaDigital.vue -->
<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { useAlmacenamientoPersonal } from "@/stores/almacenamiento";
import { ref, onMounted } from "vue";

const authStore = useAuthStore();
const userStore = useUserStore();
const almacenamiento = useAlmacenamientoPersonal();

const cargando = ref(true);
const inputRef = ref(null);

onMounted(async () => {
  if (authStore.checkAuth()) {
    await userStore.fetchUserData();
    await userStore.fetchModules();
    await userStore.fetchSchoolData();
    await almacenamiento.cargarArchivos();
  }
  cargando.value = false;
});

// Subir archivo
const subirArchivo = () => {
  inputRef.value?.click();
};

const manejarSubida = async (evento) => {
  const archivos = Array.from(evento.target.files);
  for (const archivo of archivos) {
    await almacenamiento.subirArchivo(archivo, []);
  }
  inputRef.value.value = "";
};

// Acciones sobre un archivo
const renombrarArchivo = (arch) => {
  const nuevo = prompt("¿Nuevo nombre?", arch.nombre);
  if (nuevo && nuevo.trim() !== "" && nuevo !== arch.nombre) {
    almacenamiento.renombrarArchivo(arch.id, nuevo.trim());
  }
};

const eliminarArchivo = (arch) => {
  if (confirm(`¿Eliminar "${arch.nombre}"? Esta acción no se puede deshacer.`)) {
    almacenamiento.eliminarArchivo(arch.id);
  }
};

// En tu componente
const descargarArchivo = (arch) => {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('No hay sesión activa. Inicia sesión de nuevo.');
    return;
  }

  const url = `${import.meta.env.VITE_API_URL}/archivos/${arch.id}?token=${encodeURIComponent(token)}`;
  
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = arch.nombre;
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
};

const verVistaPrevia = (arch) => {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('No hay sesión activa. Inicia sesión de nuevo.');
    return;
  }

  const url = `${import.meta.env.VITE_API_URL}/archivos/${arch.id}?token=${encodeURIComponent(token)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
};

</script>

<template>
  <Header variante="normal" />

  <main class="min-h-screen bg-gray-50">
    <!-- Sección de bienvenida -->
    <section class="text-center mx-auto py-8 px-4 max-w-3xl">
      <h2 class="titulo-2 text-guinda-100 mb-2">Bienvenido a tu Bóveda Digital</h2>
      <p class="cuerpo-1 text-gray-600 mb-6">Guarda, organiza y accede a tus archivos cuando quieras.</p>

      <!-- Botón de subida -->
      <Boton
        @click="subirArchivo"
        variante="primario"
        tamano="grande"
        bloque
        class="max-w-xs mx-auto"
      >
        📤 Subir Archivo(s)
      </Boton>
      <input
        ref="inputRef"
        type="file"
        @change="manejarSubida"
        multiple
        class="hidden"
        aria-label="Seleccionar archivos para subir"
      />
    </section>

    <!-- Loader -->
    <div v-if="cargando" class="flex flex-col items-center py-16">
      <div class="w-10 h-10 border-4 border-guinda-100 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-gray-500">Cargando tus archivos...</p>
    </div>

    <!-- Lista de archivos -->
    <section v-else class="px-4 pb-20">
      <div
        v-if="almacenamiento.listaDeArchivos.length === 0"
        class="text-center py-16 text-gray-500"
      >
        <p class="text-lg">Aún no tienes archivos.</p>
        <p class="text-sm mt-2">Sube tu primer archivo para comenzar.</p>
      </div>

      <!-- Lista responsiva -->
      <ul class="space-y-3 max-w-3xl mx-auto">
        <li
          v-for="arch in almacenamiento.listaDeArchivos"
          :key="arch.id"
          class="bg-white p-4 rounded-lg shadow-sm border flex flex-col sm:flex-row items-center justify-between gap-4 transition-all hover:shadow-md hover:bg-gray-50"
        >
          <!-- Información del archivo -->
          <div class="flex items-center gap-4 min-w-0 flex-1">
            <!-- Ícono -->
            <div class="flex-shrink-0 w-12 h-12 bg-gray-100 flex items-center justify-center rounded-lg">
              <span v-if="arch.tipoMime.startsWith('image/')">🖼️</span>
              <span v-else-if="arch.tipoMime === 'application/pdf'">📄</span>
              <span v-else>📁</span>
            </div>

            <!-- Nombre y fecha -->
            <div class="min-w-0 flex-1">
              <p class="font-medium text-gray-800 truncate" :title="arch.nombre">
                {{ arch.nombre }}
              </p>
              <small class="text-gray-500">
                Subido el {{ new Date(arch.fecha).toLocaleDateString('es-MX', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                }) }}
              </small>
            </div>
          </div>

          <!-- Acciones -->
          <div class="flex gap-2 flex-shrink-0 w-full sm:w-auto">
            <Boton
              @click="descargarArchivo(arch)"
              variante="secundario"
              tamano="pequeno"
              title="Descargar archivo"
            >
              Descargar
            </Boton>
            <Boton
              @click="eliminarArchivo(arch)"
              variante="peligro"
              tamano="pequeno"
              title="Eliminar archivo"
            >
              Eliminar
            </Boton>
          </div>
        </li>
      </ul>
    </section>
  </main>

  <Footer class="mt-auto" />
</template>

<style scoped>
/* Animación de carga */
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>