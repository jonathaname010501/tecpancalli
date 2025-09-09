<script setup>
import { onMounted, ref, computed, onActivated, watch } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useUserStore } from "@/stores/persona";
import { useHistorialStore } from "@/stores/historial";
import casas from "@/assets/data/delegaciones.json";

const router = useRouter();
const userStore = useUserStore();
const historialStore = useHistorialStore();

// Cache para detalles de reportes
const cacheDetalles = ref(new Map());

// Filtros - Usar valores del localStorage si existen
const fecha = ref(localStorage.getItem('historial_fecha') || "");
const filtroCasa = ref(localStorage.getItem('historial_casa') || "");
const tipoReporte = ref(localStorage.getItem('historial_tipo') || "ORD");
const filtroGestionesIncidencias = ref(localStorage.getItem('historial_gestiones') || "TODOS");

// Lista de casas
const casasList = ref(casas);

// Computed para verificar si el usuario tiene casa asignada
const tieneCasaAsignada = computed(() => {
  return Boolean(userStore.casa) && userStore.casa !== "";
});

// Computed para obtener el ID de casa del usuario
const idCasaUsuario = computed(() => {
  if (!tieneCasaAsignada.value) return null;
  return Number(userStore.casa);
});

// Guardar filtros en localStorage cuando cambian
const guardarFiltros = () => {
  localStorage.setItem('historial_fecha', fecha.value);
  localStorage.setItem('historial_casa', filtroCasa.value);
  localStorage.setItem('historial_tipo', tipoReporte.value);
  localStorage.setItem('historial_gestiones', filtroGestionesIncidencias.value);
};

// Función para cargar historial con los filtros actuales
const aplicarFiltros = async () => {
  try {
    guardarFiltros();
    
    // Si el usuario tiene casa asignada, siempre usar esa casa
    const casaAFiltrar = tieneCasaAsignada.value ? idCasaUsuario.value : (filtroCasa.value || null);
    
    await historialStore.cargarHistorial({
      fecha: fecha.value,
      casa: casaAFiltrar,
      tipo: tipoReporte.value,
    });
    
    // Limpiar cache cuando se cambian los filtros principales
    cacheDetalles.value.clear();
  } catch (err) {
    console.error("Error al aplicar filtros:", err);
  }
};

// Cargar al montar y cuando se reactiva la vista
onMounted(async () => {
  try {
    if (!userStore.id_escuela) {
      await userStore.fetchUserData();
    }

    // Si el usuario tiene casa asignada, preseleccionarla y deshabilitar cambios
    if (tieneCasaAsignada.value) {
      filtroCasa.value = idCasaUsuario.value.toString();
    } else if (userStore.casa && !filtroCasa.value) {
      // Para compatibilidad con el formato anterior
      const casaMatch = casasList.value.find(
        (c) => c.alcaldia === userStore.casa
      );
      if (casaMatch) {
        filtroCasa.value = casaMatch.id_casa.toString();
      }
    }

    // Si no hay fecha establecida, usar hoy
    if (!fecha.value) {
      fecha.value = new Date().toISOString().split("T")[0];
    }

    // Aplicar filtros
    await aplicarFiltros();
  } catch (err) {
    console.error("Error al inicializar historial:", err);
  }
});

// Cuando la vista se reactiva (al volver del detalle)
onActivated(async () => {
  // No recargar todo, solo mantener los filtros actuales
  console.log("Vista reactivada, manteniendo filtros");
});

// ✅ Obtener nombre de la casa
const nombreCasa = (id) => {
  const casa = casasList.value.find(c => c.id_casa === id);
  return casa ? casa.nombre_completo : "Sin casa";
};

// ✅ Navegar a detalle: usar el tipo del reporte real
const verDetalles = (reporte) => {
  router.push({
    name: "ReporteDetalle",
    params: { id: reporte.id, tipo: reporte.tipo }
  });
};

// ✅ Obtener información detallada de un reporte con cache
const obtenerDetalleConCache = async (reporte) => {
  const cacheKey = `${reporte.id}_${reporte.tipo}`;
  
  // Si ya está en cache, devolverlo
  if (cacheDetalles.value.has(cacheKey)) {
    return cacheDetalles.value.get(cacheKey);
  }
  
  // Si no está en cache, obtenerlo
  const detalle = await historialStore.obtenerDetalleReporte(reporte.id, reporte.tipo);
  
  if (detalle) {
    cacheDetalles.value.set(cacheKey, detalle);
  }
  
  return detalle;
};

// ✅ Computed para mostrar indicadores de filtros activos
const filtrosActivos = computed(() => {
  const filtros = [];
  if (filtroGestionesIncidencias.value !== "TODOS") {
    filtros.push("Gestiones/Incidencias");
  }
  return filtros;
});

// ✅ Cargar detalles para filtros cuando se apliquen
const cargarDetallesParaFiltros = async () => {
  if (filtroGestionesIncidencias.value !== "TODOS") {
    // Cargar detalles de todos los reportes visibles
    const promesas = historialStore.reportes.map(reporte => 
      obtenerDetalleConCache(reporte)
    );
    await Promise.all(promesas);
  }
};

// ✅ Watch para cargar detalles cuando cambian los filtros avanzados
watch(filtroGestionesIncidencias, async (nuevoValor) => {
  guardarFiltros();
  if (nuevoValor !== "TODOS") {
    await cargarDetallesParaFiltros();
  }
}, { flush: 'post' });

// ✅ Datos filtrados con nuevos filtros
const reportesFiltrados = computed(() => {
  let filteredReports = [...historialStore.reportes];

  // Filtro básico existente
  if (tieneCasaAsignada.value) {
    filteredReports = filteredReports.filter(r => r.id_casa === idCasaUsuario.value);
  } else if (filtroCasa.value) {
    filteredReports = filteredReports.filter(r => r.id_casa === Number(filtroCasa.value));
  }

  if (fecha.value) {
    filteredReports = filteredReports.filter(r => r.fecha === fecha.value);
  }

  // Filtro por tipo de reporte - solo mostrar término y extraordinario cuando se filtra por gestiones
  if (filtroGestionesIncidencias.value !== "TODOS") {
    filteredReports = filteredReports.filter(reporte => 
      reporte.tipo === 'termino' || reporte.tipo === 'extraordinario'
    );
  }

  // Filtro por gestiones/incidencias (usando cache)
  if (filtroGestionesIncidencias.value !== "TODOS") {
    filteredReports = filteredReports.filter(reporte => {
      const cacheKey = `${reporte.id}_${reporte.tipo}`;
      const detalle = cacheDetalles.value.get(cacheKey);
      
      if (detalle) {
        // Usar información del cache
        const tieneGestiones = (detalle.gestiones && detalle.gestiones.length > 0) || 
                              (detalle.gestion_urbana === true);
        const tieneIncidencias = (detalle.incidencias && detalle.incidencias.length > 0) || 
                                (detalle.incidencias === true);
        
        if (filtroGestionesIncidencias.value === "CON") {
          return tieneGestiones || tieneIncidencias;
        } else if (filtroGestionesIncidencias.value === "SIN") {
          return !tieneGestiones && !tieneIncidencias;
        }
      }
      
      // Si no hay detalle en cache, mostrar todos (para no filtrar prematuramente)
      return true;
    });
  }

  return filteredReports;
});
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />
    <main class="flex-grow container mx-auto px-4 py-8">
      <div class="text-center mb-8">
        <h1 class="titulo-1 text-guinda-100">Historial de Reportes</h1>
        <p class="cuerpo-2 text-gris-80">
          Consulta los reportes por fecha, tipo y Casa de Gobierno
        </p>
      </div>

      <!-- Filtros -->
      <div class="bg-marfil border-radio-4 sombra p-6 mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Fecha -->
        <div>
          <label class="block cuerpo-2 text-gris-100 mb-2">Fecha</label>
          <input
            v-model="fecha"
            type="date"
            class="w-full p-2 border border-gris-40 rounded"
            @input="aplicarFiltros"
          />
        </div>

        <!-- Casa de Gobierno -->
        <div>
          <label class="block cuerpo-2 text-gris-100 mb-2">Casa de Gobierno</label>
          <select
            v-model="filtroCasa"
            :disabled="tieneCasaAsignada"
            class="w-full p-2 border border-gris-40 rounded"
            @change="aplicarFiltros"
          >
            <option value="">TODAS LAS CASAS</option>
            <option
              v-for="casa in casasList"
              :key="casa.id_casa"
              :value="casa.id_casa.toString()"
            >
              {{ casa.nombre_completo }}
            </option>
          </select>
        </div>

        <!-- Tipo de Reporte -->
        <div>
          <label class="block cuerpo-2 text-gris-100 mb-2">Tipo de Reporte</label>
          <select
            v-model="tipoReporte"
            class="w-full p-2 border border-gris-40 rounded"
            @change="aplicarFiltros"
          >
            <option value="ORD">Ordinario</option>
            <option value="EXTRA">Extraordinario</option>
          </select>
        </div>

        <!-- Filtros adicionales -->
        <div class="space-y-3">
          <div>
            <label class="block cuerpo-2 text-gris-100 mb-2">Gestiones/Incidencias</label>
            <select
              v-model="filtroGestionesIncidencias"
              class="w-full p-2 border border-gris-40 rounded"
              @change="guardarFiltros"
            >
              <option value="TODOS">Todos</option>
              <option value="CON">Con gestiones/incidencias</option>
              <option value="SIN">Sin gestiones/incidencias</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Indicadores de filtros activos -->
      <div v-if="filtrosActivos.length > 0" class="mb-4">
        <div class="flex flex-wrap gap-2">
          <span 
            v-for="filtro in filtrosActivos" 
            :key="filtro"
            class="inline-block px-3 py-1 bg-azul-100 text-azul-800 text-xs rounded-full"
          >
            {{ filtro }}
          </span>
        </div>
      </div>

      <!-- Estado de carga -->
      <div v-if="historialStore.loading" class="text-center py-8">
        <p class="cuerpo-2 text-gris-80">Cargando reportes...</p>
      </div>

      <!-- Error -->
      <div v-else-if="historialStore.error" class="text-center py-8 text-rojo-600">
        <p>{{ historialStore.error }}</p>
      </div>

      <!-- Tabla simplificada -->
      <div v-else class="bg-white border-radio-4 sombra overflow-hidden">
        <table class="w-full">
          <thead class="bg-guinda-100 text-white">
            <tr>
              <th class="py-3 px-4 text-left">Escuela</th>
              <th class="py-3 px-4 text-center">Tipo</th>
              <th class="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="reporte in reportesFiltrados"
              :key="reporte.id"
              :class="{
                'bg-azul-5': tipoReporte === 'ORD' && reporte.tipo === 'llegada',
                'bg-dorado-5': tipoReporte === 'ORD' && reporte.tipo === 'termino',
                'bg-gris-5': tipoReporte === 'EXTRA'
              }"
            >
              <td class="py-3 px-4 cuerpo-2 text-gris-100">{{ reporte.escuela }}</td>
              <td class="py-3 px-4 text-center">
                <span
                  class="inline-block px-3 py-1 text-xs font-medium rounded-full"
                  :class="{
                    'bg-dorado-100 text-blanco': tipoReporte === 'ORD' && reporte.tipo === 'llegada',
                    'bg-guinda-100 text-blanco': tipoReporte === 'ORD' && reporte.tipo === 'termino',
                    'bg-morado-100 text-morado-800': tipoReporte === 'EXTRA'
                  }"
                >
                  {{ 
                    tipoReporte === 'ORD'
                      ? (reporte.tipo === 'llegada' ? 'Llegada' : 'Término')
                      : 'Extraordinario'
                  }}
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <Boton
                  variante="secundario"
                  tamano="pequeno"
                  @click="verDetalles(reporte)"
                >
                  Ver
                </Boton>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="reportesFiltrados.length === 0" class="text-center py-8 cuerpo-2 text-gris-80">
          No hay reportes para esta fecha y filtro.
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>