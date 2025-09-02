<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useSuperUsuarioStore } from "@/stores/superusuario"; // ✅ Nueva store
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { ref, onMounted } from "vue";

// Importar etiquetas desde JSON
import etiquetasDisponibles from "@/assets/data/etiquetas.json";

const authStore = useAuthStore();
const userStore = useUserStore();
const superusuarioStore = useSuperUsuarioStore(); // ✅ Usar nueva store

const cargando = ref(true);

// Estados para etiquetas
const archivoEtiquetas = ref(null);
const etiquetasSeleccionadas = ref([]);

onMounted(async () => {
  if (authStore.checkAuth()) {
    await superusuarioStore.cargarTodosLosArchivos(); // ✅ Usar nueva acción
  }
  cargando.value = false;
});

// Acciones - Actualizadas para usar rutas de superusuario
const descargarArchivo = (arch) => {
  const token = localStorage.getItem('token');
  // ✅ Cambiar URL a ruta de superusuario
  const url = `${import.meta.env.VITE_API_URL}/superusuario/archivos/${arch.id}?token=${encodeURIComponent(token)}`;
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
  // ✅ Cambiar URL a ruta de superusuario
  const url = `${import.meta.env.VITE_API_URL}/superusuario/archivos/${arch.id}?token=${encodeURIComponent(token)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
};

// === FUNCIONES PARA ETIQUETAS ===

const obtenerNombreEtiqueta = (id) => {
  const etiqueta = etiquetasDisponibles.find(e => e.id === id);
  return etiqueta ? etiqueta.nombre : `Etiqueta ${id}`;
};

const abrirSelectorEtiquetas = (arch) => {
  archivoEtiquetas.value = arch;
  etiquetasSeleccionadas.value = [...arch.etiquetas].map(id => Number(id));
};

const toggleEtiqueta = (id) => {
  const index = etiquetasSeleccionadas.value.indexOf(id);
  if (index === -1) {
    etiquetasSeleccionadas.value.push(id);
  } else {
    etiquetasSeleccionadas.value.splice(index, 1);
  }
};

// ✅ Actualizar para usar la nueva store
const guardarEtiquetas = async () => {
  if (archivoEtiquetas.value) {
    await superusuarioStore.actualizarEtiquetas(
      archivoEtiquetas.value.id,
      etiquetasSeleccionadas.value
    );
    archivoEtiquetas.value = null;
  }
};

// ✅ Actualizar para usar la nueva store
const eliminarArchivo = (arch) => {
  if (confirm(`¿Eliminar "${arch.nombre}" subido por ${arch.personaNombre || `ID:${arch.usuarioId}`}?`)) {
    superusuarioStore.eliminarArchivo(arch.id);
  }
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
        <strong>Total:</strong> {{ superusuarioStore.listaDeArchivos.length }} archivos
      </div>

      <ul class="space-y-3 max-w-5xl mx-auto">
        <li
          v-for="arch in superusuarioStore.listaDeArchivos"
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
                Usuario: <strong>{{ arch.personaNombre || arch.usuarioNombre || `ID:${arch.usuarioId}` }}</strong> · 
                {{ new Date(arch.fecha).toLocaleString('es-MX') }}
              </small>

              <!-- Etiquetas visibles con nombres -->
              <div v-if="arch.etiquetas?.length" class="flex flex-wrap gap-1 mt-2">
                <span
                  v-for="id in arch.etiquetas"
                  :key="id"
                  class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
                >
                  {{ obtenerNombreEtiqueta(Number(id)) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Acciones -->
          <div class="flex gap-2 flex-shrink-0">
            <Boton
              @click="abrirSelectorEtiquetas(arch)"
              variante="terciario"
              tamano="pequeno"
            >
              🏷️ Etiquetas
            </Boton>
            <Boton @click="verVistaPrevia(arch)" variante="terciario" tamano="pequeno">
              Ver
            </Boton>
            <Boton @click="descargarArchivo(arch)" variante="secundario" tamano="pequeno">
              ↓ Descargar
            </Boton>
            <Boton @click="eliminarArchivo(arch)" variante="peligro" tamano="pequeno">
              🗑️ Eliminar
            </Boton>
          </div>
        </li>
      </ul>
    </section>
  </main>

  <!-- Modal para seleccionar etiquetas -->
  <div
    v-if="archivoEtiquetas"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
  >
    <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
      <h3 class="text-lg font-semibold mb-4">Editar Etiquetas</h3>
      <p class="mb-2">
        <strong>Archivo:</strong> {{ archivoEtiquetas.nombre }}
      </p>
      <p class="mb-4 text-sm text-gray-600">
        Usuario: {{ archivoEtiquetas.personaNombre || archivoEtiquetas.usuarioNombre || `ID:${archivoEtiquetas.usuarioId}` }}
      </p>

      <div class="space-y-2 max-h-60 overflow-y-auto p-2">
        <label
          v-for="etiqueta in etiquetasDisponibles"
          :key="etiqueta.id"
          class="flex items-center gap-2"
        >
          <input
            type="checkbox"
            :checked="etiquetasSeleccionadas.includes(etiqueta.id)"
            @change="toggleEtiqueta(etiqueta.id)"
            class="form-checkbox"
          />
          <span>{{ etiqueta.nombre }}</span>
        </label>
      </div>

      <div class="flex justify-end gap-2 mt-6">
        <Boton
          @click="archivoEtiquetas = null"
          variante="terciario"
          tamano="pequeno"
        >
          Cancelar
        </Boton>
        <Boton @click="guardarEtiquetas" variante="primario" tamano="pequeno">
          Guardar
        </Boton>
      </div>
    </div>
  </div>

  <Footer class="mt-auto" />
</template>