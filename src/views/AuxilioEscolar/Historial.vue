<script setup>
import { onMounted, ref, computed } from "vue";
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

// Filtros
const fecha = ref("");
const filtroCasa = ref("");
const tipoReporte = ref("ORD");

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

// Fecha por defecto: hoy
const hoy = new Date().toISOString().split("T")[0];
fecha.value = hoy;

// Función para cargar historial con los filtros actuales
const aplicarFiltros = async () => {
  try {
    // Si el usuario tiene casa asignada, siempre usar esa casa
    const casaAFiltrar = tieneCasaAsignada.value ? idCasaUsuario.value : (filtroCasa.value || null);
    
    await historialStore.cargarHistorial({
      fecha: fecha.value,
      casa: casaAFiltrar,
      tipo: tipoReporte.value,
    });
  } catch (err) {
    console.error("Error al aplicar filtros:", err);
  }
};

// Cargar al montar
onMounted(async () => {
  try {
    if (!userStore.id_escuela) {
      await userStore.fetchUserData();
      await userStore.fetchSchoolData();
    }

    // Si el usuario tiene casa asignada, preseleccionarla y deshabilitar cambios
    if (tieneCasaAsignada.value) {
      filtroCasa.value = idCasaUsuario.value;
    } else if (userStore.casa && !filtroCasa.value) {
      // Para compatibilidad con el formato anterior
      const casaMatch = casasList.value.find(
        (c) => c.alcaldia === userStore.casa
      );
      if (casaMatch) {
        filtroCasa.value = casaMatch.id_casa;
      }
    }

    // Aplicar filtros iniciales
    await aplicarFiltros();
  } catch (err) {
    console.error("Error al inicializar historial:", err);
  }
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

// ✅ Datos filtrados - el backend ya filtra, pero mantenemos el filtro frontend por consistencia
const reportesFiltrados = computed(() => {
  // Si el usuario tiene casa asignada, filtrar solo por esa casa
  if (tieneCasaAsignada.value) {
    return historialStore.reportes.filter(r => {
      const porFecha = !fecha.value || r.fecha === fecha.value;
      const porCasa = r.id_casa === idCasaUsuario.value;
      return porFecha && porCasa;
    });
  }
  
  // Si no tiene casa asignada, usar el filtro seleccionado
  return historialStore.reportes.filter(r => {
    const porFecha = !fecha.value || r.fecha === fecha.value;
    const porCasa = !filtroCasa.value || r.id_casa === Number(filtroCasa.value);
    return porFecha && porCasa;
  });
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
      <div class="bg-marfil border-radio-4 sombra p-6 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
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
              :value="casa.id_casa"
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
      </div>

      <!-- Estado de carga -->
      <div v-if="historialStore.loading" class="text-center py-8">
        <p class="cuerpo-2 text-gris-80">Cargando reportes...</p>
      </div>

      <!-- Error -->
      <div v-else-if="historialStore.error" class="text-center py-8 text-rojo-600">
        <p>{{ historialStore.error }}</p>
      </div>

      <!-- Tabla -->
      <div v-else class="bg-white border-radio-4 sombra overflow-hidden">
        <table class="w-full">
          <thead class="bg-guinda-100 text-white">
            <tr>
              <th class="py-3 px-4 text-left">Escuela</th>
              <th class="py-3 px-4 text-center">Casa</th>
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
              <td class="py-3 px-4 cuerpo-2 text-gris-80 text-center">
                {{ nombreCasa(reporte.id_casa) }}
              </td>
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