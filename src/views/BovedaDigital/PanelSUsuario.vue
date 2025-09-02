<!-- views/BovedaDigital/PanelSUsuario.vue -->
<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useAlmacenamientoPersonal } from "@/stores/almacenamiento";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { ref, onMounted } from "vue";

const authStore = useAuthStore();
const userStore = useUserStore();
const almacenamiento = useAlmacenamientoPersonal();

const cargando = ref(true);

onMounted(async () => {
  if (authStore.checkAuth()) {
    // Cargar todos los archivos (usa el nuevo método)
    await almacenamiento.cargarTodosLosArchivos();
  }
  cargando.value = false;
});

// Acciones
const descargarArchivo = (arch) => {
  const token = localStorage.getItem('token');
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
  const url = `${import.meta.env.VITE_API_URL}/archivos/${arch.id}?token=${encodeURIComponent(token)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
};
</script>

<template>
  <Header variante="normal" />

  <main class="min-h-screen bg-gray-50">
    <section class="text-center mx-auto py-8 px-4 max-w-5xl">
      <h2 class="titulo-2 text-guinda-100">Panel de Superusuario</h2>
      <p class="cuerpo-1 text-gray-600">Acceso directo a todos los archivos almacenados.</p>
    </section>

    <!-- Loader -->
    <div v-if="cargando" class="flex flex-col items-center py-16">
      <div class="w-10 h-10 border-4 border-guinda-100 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-gray-500">Cargando registros...</p>
    </div>

    <!-- Lista de archivos -->
    <section v-else class="px-4 pb-20">
      <div class="text-right mb-4">
        <strong>Total:</strong> {{ almacenamiento.listaDeArchivos.length }} archivos
      </div>

      <ul class="space-y-3 max-w-5xl mx-auto">
        <li
          v-for="arch in almacenamiento.listaDeArchivos"
          :key="arch.id"
          class="bg-white p-4 rounded-lg shadow-sm border flex flex-col sm:flex-row items-center justify-between gap-4 transition-all hover:shadow-md"
        >
          <!-- Información -->
          <div class="flex items-center gap-4 min-w-0 flex-1">
            <div class="flex-shrink-0 w-12 h-12 bg-gray-100 flex items-center justify-center rounded-lg">
              <span v-if="arch.tipoMime.startsWith('image/')">🖼️</span>
              <span v-else-if="arch.tipoMime === 'application/pdf'">📄</span>
              <span v-else>📁</span>
            </div>

            <div class="min-w-0 flex-1">
              <p class="font-medium text-gray-800 truncate">{{ arch.nombre }}</p>
              <small class="text-gray-500">
                Usuario ID: <strong>{{ arch.usuarioId }}</strong> · 
                {{ new Date(arch.fecha).toLocaleString('es-MX') }}
              </small>
              <div class="mt-1">
                <code class="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                  Etiquetas: {{ arch.etiquetas }}
                </code>
              </div>
            </div>
          </div>

          <!-- Acciones -->
          <div class="flex gap-2 flex-shrink-0">
            <Boton @click="verVistaPrevia(arch)" variante="terciario" tamano="pequeno">
              Ver
            </Boton>
            <Boton @click="descargarArchivo(arch)" variante="secundario" tamano="pequeno">
              ↓ Descargar
            </Boton>
          </div>
        </li>
      </ul>
    </section>
  </main>

  <Footer class="mt-auto" />
</template>