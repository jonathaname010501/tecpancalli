<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useSuperUsuarioStore } from "@/stores/superusuario";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { ref, onMounted, computed } from "vue";

// Importar etiquetas y casas desde JSON
import etiquetasDisponibles from "@/assets/data/etiquetas.json";
import casas from "@/assets/data/delegaciones.json";

const authStore = useAuthStore();
const userStore = useUserStore();
const superusuarioStore = useSuperUsuarioStore();

const cargando = ref(true);

// Estados para etiquetas
const archivoEtiquetas = ref(null);
const etiquetasSeleccionadas = ref([]);

// Estados para filtros
const filtroEtiqueta = ref("");
const filtroCasa = ref("");
const filtroNombre = ref("");
const filtroPersona = ref("");

// Computed para filtrar archivos - CORREGIDO
const archivosFiltrados = computed(() => {
  return superusuarioStore.listaDeArchivos.filter((archivo) => {
    // Filtro por nombre de archivo
    if (filtroNombre.value && archivo.nombre) {
      if (
        !archivo.nombre.toLowerCase().includes(filtroNombre.value.toLowerCase())
      ) {
        return false;
      }
    }

    // Filtro por nombre de persona - MANEJAR undefined
    if (filtroPersona.value && archivo.nombrePersona) {
      if (
        !archivo.nombrePersona
          .toLowerCase()
          .includes(filtroPersona.value.toLowerCase())
      ) {
        return false;
      }
    }

    // Filtro por etiqueta
    if (filtroEtiqueta.value) {
      const etiquetaId = parseInt(filtroEtiqueta.value);
      if (!archivo.etiquetas || !archivo.etiquetas.includes(etiquetaId)) {
        return false;
      }
    }

    // Filtro por casa
    if (filtroCasa.value) {
      const casaId = parseInt(filtroCasa.value);
      if (archivo.idCasa !== casaId) {
        return false;
      }
    }

    return true;
  });
});

// Obtener casas únicas de los archivos - CORREGIDO
const casasUnicas = computed(() => {
  const casasSet = new Set();
  const casasMap = new Map();

  superusuarioStore.listaDeArchivos.forEach((archivo) => {
    const casaId = archivo.idCasa;
    // Verificar que casaId exista y no sea null/undefined
    if (casaId && !casasSet.has(casaId)) {
      casasSet.add(casaId);
      const casa = casas.find((c) => c.id_casa === casaId);
      if (casa) {
        casasMap.set(casaId, casa);
      } else {
        // Casa no encontrada en el JSON, crear una entrada genérica
        casasMap.set(casaId, {
          id_casa: casaId,
          nombre_completo: `Casa ${casaId}`,
        });
      }
    }
  });

  return Array.from(casasMap.values());
});

onMounted(async () => {
  if (authStore.checkAuth()) {
    await superusuarioStore.cargarTodosLosArchivos();
  }
  cargando.value = false;
});

// Acciones - CORREGIDAS para manejar datos indefinidos
const descargarArchivo = (arch) => {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("No hay sesión activa. Inicia sesión de nuevo.");
    return;
  }

  const tokenCodificado = encodeURIComponent(token);
  const url = `${import.meta.env.VITE_API_URL}/superusuario/archivos/${
    arch.id
  }?token=${tokenCodificado}`;
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = arch.nombre || `archivo_${arch.id}`;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
};

const verVistaPrevia = (arch) => {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("No hay sesión activa. Inicia sesión de nuevo.");
    return;
  }

  const tokenCodificado = encodeURIComponent(token);
  const url = `${import.meta.env.VITE_API_URL}/superusuario/archivos/${
    arch.id
  }?token=${tokenCodificado}`;
  window.open(url, "_blank", "noopener,noreferrer");
};

// === FUNCIONES PARA ETIQUETAS ===

// Manejar datos indefinidos
const obtenerNombreEtiqueta = (id) => {
  if (!id) return "Sin etiqueta";
  const etiqueta = etiquetasDisponibles.find((e) => e.id === id);
  return etiqueta ? etiqueta.nombre : `Etiqueta ${id}`;
};

const obtenerNombreCasa = (id) => {
  if (!id) return "Sin casa";
  const casa = casas.find((c) => c.id_casa === id);
  return casa ? casa.nombre_completo : `Casa ${id}`;
};

const abrirSelectorEtiquetas = (arch) => {
  archivoEtiquetas.value = arch;
  // Manejar caso donde etiquetas puede ser null/undefined
  etiquetasSeleccionadas.value = (arch.etiquetas || []).map((id) => Number(id));
};

const toggleEtiqueta = (id) => {
  const index = etiquetasSeleccionadas.value.indexOf(id);
  if (index === -1) {
    etiquetasSeleccionadas.value.push(id);
  } else {
    etiquetasSeleccionadas.value.splice(index, 1);
  }
};

const guardarEtiquetas = async () => {
  if (archivoEtiquetas.value) {
    await superusuarioStore.actualizarEtiquetas(
      archivoEtiquetas.value.id,
      etiquetasSeleccionadas.value
    );
    archivoEtiquetas.value = null;
  }
};

const eliminarArchivo = (arch) => {
  const nombreMostrar = arch.nombre || `Archivo ID:${arch.id}`;
  const personaMostrar = arch.nombrePersona || `Usuario ID:${arch.usuarioId}`;

  if (confirm(`¿Eliminar "${nombreMostrar}" subido por ${personaMostrar}?`)) {
    superusuarioStore.eliminarArchivo(arch.id);
  }
};

// Limpiar filtros
const limpiarFiltros = () => {
  filtroEtiqueta.value = "";
  filtroCasa.value = "";
  filtroNombre.value = "";
  filtroPersona.value = "";
};
</script>

<template>
  <Header variante="normal" />

  <main class="min-h-screen bg-gray-50">
    <section class="text-center mx-auto py-8 px-4">
      <h2 class="titulo-2 text-guinda-100">Panel de Superusuario</h2>
      <p class="cuerpo-1 text-gray-600">
        Acceso directo a todos los archivos almacenados.
      </p>
    </section>

    <!-- Controles de filtro - REDISEÑO -->
    <section class="px-4 mb-6">
      <div class="bg-white p-4 rounded-lg shadow-sm border">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <!-- Filtro por nombre de archivo -->
          <div class="lg:col-span-1">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Nombre archivo
            </label>
            <input
              v-model="filtroNombre"
              type="text"
              placeholder="Buscar archivo..."
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-sm"
            />
          </div>

          <!-- Filtro por nombre de persona -->
          <div class="lg:col-span-1">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Nombre persona
            </label>
            <input
              v-model="filtroPersona"
              type="text"
              placeholder="Buscar persona..."
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-sm"
            />
          </div>

          <!-- Filtro por etiqueta -->
          <div class="lg:col-span-1">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Etiqueta
            </label>
            <select
              v-model="filtroEtiqueta"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-sm"
            >
              <option value="">Todas</option>
              <option
                v-for="etiqueta in etiquetasDisponibles"
                :key="etiqueta.id"
                :value="etiqueta.id"
              >
                {{ etiqueta.nombre }}
              </option>
            </select>
          </div>

          <!-- Filtro por casa -->
          <div class="lg:col-span-1">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Casa
            </label>
            <select
              v-model="filtroCasa"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-sm"
            >
              <option value="">Todas</option>
              <option
                v-for="casa in casasUnicas"
                :key="casa.id_casa"
                :value="casa.id_casa"
              >
                {{ casa.nombre_completo }}
              </option>
            </select>
          </div>

          <!-- Botón para limpiar filtros -->
          <div class="lg:col-span-1 flex items-end">
            <Boton
              @click="limpiarFiltros"
              variante="terciario"
              tamano="pequeno"
              class="w-full"
            >
              🧹 Limpiar
            </Boton>
          </div>
        </div>
      </div>
    </section>

    <!-- Loader -->
    <div v-if="cargando" class="flex flex-col items-center py-16">
      <div
        class="w-10 h-10 border-4 border-guinda-100 border-t-transparent rounded-full animate-spin"
      ></div>
      <p class="mt-4 text-gray-500">Cargando registros...</p>
    </div>

    <!-- Lista de archivos - REDISEÑO COMPLETO -->
    <section v-else class="px-4 pb-20">
      <div class="mb-4">
        <div class="text-center sm:text-left mb-2">
          <strong class="text-gray-700">
            Total: {{ archivosFiltrados.length }} archivos
            <span
              v-if="
                superusuarioStore.listaDeArchivos.length !==
                archivosFiltrados.length
              "
            >
              (filtrados de {{ superusuarioStore.listaDeArchivos.length }})
            </span>
          </strong>
        </div>
      </div>

      <!-- Lista con diseño en bloque -->
      <div class="space-y-3">
        <div
          v-for="arch in archivosFiltrados"
          :key="arch.id"
          class="bg-white rounded-lg shadow-sm border transition-all hover:shadow-md hover:bg-gray-50 overflow-hidden"
        >
          <!-- Contenedor principal -->
          <div class="p-4">
            <!-- Header del archivo -->
            <div class="flex items-start gap-3 mb-3">
              <!-- Ícono grande -->
              <div
                class="flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center"
              >
                <span
                  class="text-xl"
                  v-if="arch.tipoMime && arch.tipoMime.startsWith('image/')"
                  >🖼️</span
                >
                <span
                  class="text-xl"
                  v-else-if="arch.tipoMime === 'application/pdf'"
                  >📄</span
                >
                <span class="text-xl" v-else>📁</span>
              </div>

              <!-- Información principal -->
              <div class="flex-1 min-w-0">
                <h3
                  class="font-medium text-gray-800 text-base leading-tight break-words"
                >
                  {{ arch.nombre || `Archivo ID:${arch.id}` }}
                </h3>
                <div class="text-xs text-gray-600 mt-1 space-y-1">
                  <p>
                    <strong>Persona:</strong>
                    {{ arch.nombrePersona || `Usuario ID:${arch.usuarioId}` }}
                  </p>
                  <p>
                    <strong>Casa:</strong> {{ obtenerNombreCasa(arch.idCasa) }}
                  </p>
                  <p>
                    <strong>Fecha:</strong>
                    {{
                      arch.fecha
                        ? new Date(arch.fecha).toLocaleString("es-MX")
                        : "Fecha desconocida"
                    }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Etiquetas -->
            <div
              v-if="arch.etiquetas && arch.etiquetas.length"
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

        <!-- Mensaje cuando no hay resultados -->
        <div
          v-if="archivosFiltrados.length === 0"
          class="text-center py-12 bg-white rounded-lg shadow-sm border"
        >
          <div class="text-gray-400 text-4xl mb-2">📁</div>
          <p class="text-gray-500">
            No se encontraron archivos que coincidan con los filtros.
          </p>
          <Boton
            @click="limpiarFiltros"
            variante="terciario"
            tamano="pequeno"
            class="mt-3"
          >
            Limpiar filtros
          </Boton>
        </div>
      </div>
    </section>
  </main>

  <!-- Modal para seleccionar etiquetas -->
  <div
    v-if="archivoEtiquetas"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
  >
    <div
      class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
    >
      <h3 class="text-lg font-semibold mb-4">Editar Etiquetas</h3>

      <div class="mb-4 p-3 bg-gray-50 rounded text-sm">
        <p class="font-medium">
          {{ archivoEtiquetas.nombre || `Archivo ID:${archivoEtiquetas.id}` }}
        </p>
        <p class="text-gray-600 mt-1">
          Persona:
          {{
            archivoEtiquetas.nombrePersona ||
            `Usuario ID:${archivoEtiquetas.usuarioId}`
          }}
        </p>
      </div>

      <div class="space-y-2 max-h-60 overflow-y-auto p-2 border rounded">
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

      <div class="flex flex-col sm:flex-row justify-end gap-2 mt-6">
        <Boton
          @click="archivoEtiquetas = null"
          variante="terciario"
          tamano="pequeno"
          class="w-full sm:w-auto"
        >
          Cancelar
        </Boton>
        <Boton
          @click="guardarEtiquetas"
          variante="primario"
          tamano="pequeno"
          class="w-full sm:w-auto"
        >
          Guardar
        </Boton>
      </div>
    </div>
  </div>

  <Footer class="mt-auto" />
</template>
