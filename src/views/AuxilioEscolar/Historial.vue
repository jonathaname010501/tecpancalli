<script setup>
import { onMounted, ref, computed } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import casas from "@/assets/data/casas.json";

const router = useRouter();
const userStore = useUserStore();
const authStore = useAuthStore();

// Estado
const loading = ref(true);
const reportes = ref([]); // [{ id, fecha, escuela, id_casa, tipo, ... }]
const error = ref(null);

// Filtros
const fecha = ref(""); // Única fecha
const filtroCasa = ref("");

// Lista de casas
const casasList = ref(casas);

// Establecer fecha por defecto: hoy
const hoy = new Date().toISOString().split("T")[0];
fecha.value = hoy;

// Obtener datos al montar
onMounted(async () => {
  try {
    if (!userStore.id_escuela) {
      await userStore.fetchUserData();
      await userStore.fetchSchoolData();
    }

    // Establecer casa por defecto
    if (userStore.casa && !filtroCasa.value) {
      const casaMatch = casasList.value.find(c => c.alcaldia === userStore.casa);
      if (casaMatch) {
        filtroCasa.value = casaMatch.id_casa;
      }
    }

    await cargarHistorial();
  } catch (err) {
    error.value = "Error al cargar el historial.";
    console.error(err);
  } finally {
    loading.value = false;
  }
});

// Cargar historial (simulado)
const cargarHistorial = async () => {
  // Aquí iría: await api.get("/reportes/historial", { params: { fecha, id_casa } })

  // Datos de ejemplo: combinamos llegadas y términos como eventos separados
  reportes.value = [
    {
      id: 1,
      tipo: "llegada",
      fecha: "2024-08-22",
      escuela: "Primaria 1",
      id_casa: 1,
      clases: true,
      gestiones: 0,
      incidencias: 0,
      comunicaciones: 0
    },
    {
      id: 2,
      tipo: "termino",
      fecha: "2024-08-22",
      escuela: "Primaria 1",
      id_casa: 1,
      clases: true,
      gestiones: 2,
      incidencias: 1,
      comunicaciones: 3
    },
    {
      id: 3,
      tipo: "llegada",
      fecha: "2024-08-22",
      escuela: "Secundaria 2",
      id_casa: 2,
      clases: true,
      gestiones: 0,
      incidencias: 0,
      comunicaciones: 1
    },
    {
      id: 4,
      tipo: "llegada",
      fecha: "2024-08-21",
      escuela: "Jardín 1",
      id_casa: 1,
      clases: false,
      gestiones: 0,
      incidencias: 0,
      comunicaciones: 0
    }
  ];
};

// Filtrar reportes por fecha y casa
const reportesFiltrados = computed(() => {
  return reportes.value.filter(r => {
    const porFecha = !fecha.value || r.fecha === fecha.value;
    const porCasa = !filtroCasa.value || r.id_casa === Number(filtroCasa.value);
    return porFecha && porCasa;
  });
});

// Obtener nombre de la casa
const nombreCasa = (id) => {
  const casa = casasList.value.find(c => c.id_casa === id);
  return casa ? casa.nombre_completo : "Sin casa";
};

// Navegar a detalle
const verDetalles = (reporte) => {
  router.push({
    name: "ReporteDetalle",
    params: { id: reporte.id, tipo: reporte.tipo }
  });
};
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 py-8">
      <div class="text-center mb-8">
        <h1 class="titulo-1 text-guinda-100">Historial de Reportes</h1>
        <p class="cuerpo-2 text-gris-80">Consulta los reportes por fecha y Casa de Gobierno</p>
      </div>

      <!-- Filtros -->
      <div class="bg-marfil border-radio-4 sombra p-6 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Fecha única -->
        <div>
          <label class="block cuerpo-2 text-gris-100 mb-2">Fecha</label>
          <input
            v-model="fecha"
            type="date"
            class="w-full p-2 border border-gris-40 rounded"
          />
        </div>

        <!-- Casa de Gobierno -->
        <div class="md:col-span-2">
          <label class="block cuerpo-2 text-gris-100 mb-2">Filtrar por Casa de Gobierno</label>
          <select
            v-model="filtroCasa"
            class="w-full p-2 border border-gris-40 rounded"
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
      </div>

      <!-- Tabla -->
      <div class="bg-white border-radio-4 sombra overflow-hidden">
        <table class="w-full">
          <thead class="bg-guinda-100 text-white">
            <tr>
              <th class="py-3 px-4 text-left">Escuela</th>
              <th class="py-3 px-4 text-center">Casa de Gobierno</th>
              <th class="py-3 px-4 text-center">Tipo</th>
              <th class="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="reporte in reportesFiltrados"
              :key="reporte.id"
              :class="reporte.tipo === 'llegada' ? 'bg-azul-5' : 'bg-dorado-5'"
            >
              <td class="py-3 px-4 cuerpo-2 text-gris-100">{{ reporte.escuela }}</td>
              <td class="py-3 px-4 cuerpo-2 text-gris-80 text-center">
                {{ nombreCasa(reporte.id_casa) }}
              </td>
              <td class="py-3 px-4 text-center">
                <span
                  class="inline-block px-3 py-1 text-xs font-medium rounded-full"
                  :class="reporte.tipo === 'llegada' 
                    ? 'bg-azul-100 text-azul-800' 
                    : 'bg-dorado-100 text-dorado-800'"
                >
                  {{ reporte.tipo === 'llegada' ? 'Llegada' : 'Término' }}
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