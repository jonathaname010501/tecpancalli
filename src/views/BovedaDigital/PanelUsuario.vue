<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { useAlmacenamientoPersonal } from "@/stores/almacenamiento";
import { ref, onMounted, computed } from "vue";
import etiquetasDisponibles from "@/assets/data/etiquetas.json";

const authStore = useAuthStore();
const userStore = useUserStore();
const almacenamiento = useAlmacenamientoPersonal();

const cargando = ref(true);
const inputRef = ref(null);

// Estados para etiquetas
const archivoEtiquetas = ref(null); // archivo actual al que se le asignan etiquetas
const etiquetasSeleccionadas = ref([]); // etiquetas seleccionadas por el usuario (IDs)

// Estados para ordenamiento
const ordenActual = ref("fecha"); // 'nombre', 'fecha', 'tipo'
const direccionOrden = ref("desc"); // 'asc' o 'desc'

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
  if (
    confirm(`¿Eliminar "${arch.nombre}"? Esta acción no se puede deshacer.`)
  ) {
    almacenamiento.eliminarArchivo(arch.id);
  }
};

const descargarArchivo = (arch) => {
  almacenamiento.descargarArchivo(arch);
};

const verVistaPrevia = (arch) => {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("No hay sesión activa. Inicia sesión de nuevo.");
    return;
  }

  const url = `${import.meta.env.VITE_API_URL}/archivos/${
    arch.id
  }?token=${encodeURIComponent(token)}`;
  window.open(url, "_blank", "noopener,noreferrer");
};

// === FUNCIONES PARA ETIQUETAS ===

// Obtener nombre de etiqueta por ID
const obtenerNombreEtiqueta = (id) => {
  const etiqueta = etiquetasDisponibles.find((e) => e.id === id);
  return etiqueta ? etiqueta.nombre : `Etiqueta ${id}`;
};

// Abrir selector de etiquetas
const abrirSelectorEtiquetas = (arch) => {
  archivoEtiquetas.value = arch;
  // Asegurarse de que sean números
  etiquetasSeleccionadas.value = [...arch.etiquetas].map((id) => Number(id));
};

// Toggle etiqueta seleccionada
const toggleEtiqueta = (id) => {
  const index = etiquetasSeleccionadas.value.indexOf(id);
  if (index === -1) {
    etiquetasSeleccionadas.value.push(id);
  } else {
    etiquetasSeleccionadas.value.splice(index, 1);
  }
};

// Guardar etiquetas seleccionadas
const guardarEtiquetas = async () => {
  if (archivoEtiquetas.value) {
    await almacenamiento.actualizarEtiquetas(
      archivoEtiquetas.value.id,
      etiquetasSeleccionadas.value
    );
    archivoEtiquetas.value = null;
  }
};

// === FUNCIONES DE ORDENAMIENTO ===

const cambiarOrden = (campo) => {
  if (ordenActual.value === campo) {
    // Si es el mismo campo, cambiar dirección
    direccionOrden.value = direccionOrden.value === "asc" ? "desc" : "asc";
  } else {
    // Si es diferente campo, establecer ascendente por defecto
    ordenActual.value = campo;
    direccionOrden.value = "asc";
  }
};

const obtenerIconoOrden = (campo) => {
  if (ordenActual.value !== campo) return "↕️";
  return direccionOrden.value === "asc" ? "↑" : "↓";
};

// Computed para archivos ordenados
const archivosOrdenados = computed(() => {
  if (!almacenamiento.listaDeArchivos) return [];

  return [...almacenamiento.listaDeArchivos].sort((a, b) => {
    let valorA, valorB;

    switch (ordenActual.value) {
      case "nombre":
        valorA = a.nombre?.toLowerCase() || "";
        valorB = b.nombre?.toLowerCase() || "";
        break;
      case "fecha":
        valorA = new Date(a.fecha);
        valorB = new Date(b.fecha);
        break;
      case "tipo":
        valorA = a.tipoMime?.toLowerCase() || "";
        valorB = b.tipoMime?.toLowerCase() || "";
        break;
      default:
        return 0;
    }

    if (valorA < valorB) {
      return direccionOrden.value === "asc" ? -1 : 1;
    }
    if (valorA > valorB) {
      return direccionOrden.value === "asc" ? 1 : -1;
    }
    return 0;
  });
});

//Otra pinche excepcion por culpa de David
const puedeEliminar = userStore.vist.includes(3);
</script>

<template>
  <Header variante="normal" />

  <main class="min-h-screen bg-gray-50">
    <!-- Sección de bienvenida -->
    <section class="text-center mx-auto py-8 px-4 max-w-3xl">
      <h2 class="titulo-2 text-guinda-100 mb-2">
        Bienvenido a tu Bóveda Digital
      </h2>
      <p class="cuerpo-1 text-gray-600 mb-6">
        Guarda, organiza y accede a tus archivos cuando quieras.
      </p>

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

    <!-- Controles de ordenamiento -->
    <section v-if="almacenamiento.listaDeArchivos.length > 0" class="px-4 mb-4">
      <div class="max-w-3xl mx-auto bg-white p-3 rounded-lg shadow-sm border">
        <div class="flex flex-wrap gap-2 items-center">
          <span class="text-sm font-medium text-gray-700">Ordenar por:</span>
          <Boton
            @click="cambiarOrden('nombre')"
            variante="terciario"
            tamano="pequeno"
            class="flex items-center gap-1"
          >
            Nombre {{ obtenerIconoOrden("nombre") }}
          </Boton>
          <Boton
            @click="cambiarOrden('fecha')"
            variante="terciario"
            tamano="pequeno"
            class="flex items-center gap-1"
          >
            Fecha {{ obtenerIconoOrden("fecha") }}
          </Boton>
          <Boton
            @click="cambiarOrden('tipo')"
            variante="terciario"
            tamano="pequeno"
            class="flex items-center gap-1"
          >
            Tipo {{ obtenerIconoOrden("tipo") }}
          </Boton>
        </div>
      </div>
    </section>

    <!-- Loader -->
    <div v-if="cargando" class="flex flex-col items-center py-16">
      <div
        class="w-10 h-10 border-4 border-guinda-100 border-t-transparent rounded-full animate-spin"
      ></div>
      <p class="mt-4 text-gray-500">Cargando tus archivos...</p>
    </div>

    <!-- Lista de archivos - REDISEÑO COMPLETO -->
    <section v-else class="px-4 pb-20">
      <div
        v-if="almacenamiento.listaDeArchivos.length === 0"
        class="text-center py-16 text-gray-500"
      >
        <p class="text-lg">Aún no tienes archivos.</p>
        <p class="text-sm mt-2">Sube tu primer archivo para comenzar.</p>
      </div>

      <!-- Lista con diseño completamente nuevo -->
      <div class="max-w-3xl mx-auto space-y-3">
        <div
          v-for="arch in archivosOrdenados"
          :key="arch.id"
          class="bg-white rounded-lg shadow-sm border transition-all hover:shadow-md hover:bg-gray-50 overflow-hidden"
        >
          <!-- Contenedor principal - diseño en bloque -->
          <div class="p-4">
            <!-- Header del archivo -->
            <div class="flex items-start gap-3 mb-3">
              <!-- Ícono grande -->
              <div class="flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <span class="text-xl" v-if="arch.tipoMime.startsWith('image/')">🖼️</span>
                <span class="text-xl" v-else-if="arch.tipoMime === 'application/pdf'">📄</span>
                <span class="text-xl" v-else>📁</span>
              </div>

              <!-- Información principal -->
              <div class="flex-1 min-w-0">
                <h3 class="font-medium text-gray-800 text-base leading-tight break-words">
                  {{ arch.nombre }}
                </h3>
                <p class="text-xs text-gray-500 mt-1">
                  Subido el {{ new Date(arch.fecha).toLocaleDateString("es-MX") }}
                </p>
              </div>
            </div>

            <!-- Etiquetas -->
            <div
              v-if="arch.etiquetas?.length"
              class="flex flex-wrap gap-1 mb-4"
            >
              <span
                v-for="id in arch.etiquetas"
                :key="id"
                class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
              >
                {{ obtenerNombreEtiqueta(Number(id)) }}
              </span>
            </div>

            <!-- Botones de acción - siempre en columna en móvil -->
            <div class="flex flex-col sm:flex-row gap-2">
              <Boton
                @click="abrirSelectorEtiquetas(arch)"
                variante="terciario"
                tamano="pequeno"
                class="w-full"
              >
                🏷️ Etiquetas
              </Boton>
              <Boton
                @click="descargarArchivo(arch)"
                variante="secundario"
                tamano="pequeno"
                class="w-full"
              >
                ⬇️ Descargar
              </Boton>
              <div v-if="puedeEliminar" class="w-full">
                <Boton
                  @click="eliminarArchivo(arch)"
                  variante="peligro"
                  tamano="pequeno"
                  class="w-full"
                >
                  🗑️ Eliminar
                </Boton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Modal para seleccionar etiquetas -->
  <div
    v-if="archivoEtiquetas"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
  >
    <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
      <h3 class="text-lg font-semibold mb-4">Asignar Etiquetas</h3>
      <p class="mb-2 text-sm">
        <strong>Archivo:</strong> {{ archivoEtiquetas.nombre }}
      </p>

      <div class="space-y-2 max-h-60 overflow-y-auto p-2">
        <label
          v-for="etiqueta in etiquetasDisponibles"
          :key="etiqueta.id"
          class="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
        >
          <input
            type="checkbox"
            :checked="etiquetasSeleccionadas.includes(etiqueta.id)"
            @change="toggleEtiqueta(etiqueta.id)"
            class="form-checkbox h-4 w-4 text-blue-600"
          />
          <span class="text-sm">{{ etiqueta.nombre }}</span>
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

<style scoped>
/* Animación de carga */
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
