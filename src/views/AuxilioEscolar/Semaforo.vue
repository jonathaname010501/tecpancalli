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

// Estado de carga y datos
const loading = ref(true);
const escuelas = ref([]); // [{ id, nombre, id_casa, reporto_llegada, reporto_termino, clases }]
const error = ref(null);

// Filtro por Casa de Gobierno
const filtroCasa = ref(""); // Valor: id_casa o ""

// Lista de casas
const casasList = ref(casas); // [{ id_casa: 1, nombre_completo: "Casa Coyoacán" }]

// Obtener datos al montar
onMounted(async () => {
  try {
    if (!userStore.id_escuela) {
      await userStore.fetchUserData();
      await userStore.fetchSchoolData();
    }

    // ✅ Establecer casa por defecto: si el usuario tiene `casa`, busca su id_casa
    if (userStore.casa && !filtroCasa.value) {
      const casaMatch = casasList.value.find(c => c.alcaldia === userStore.casa);
      if (casaMatch) {
        filtroCasa.value = casaMatch.id_casa;
      }
    }

    await cargarDatosSemaforo();
  } catch (err) {
    error.value = "No se pudieron cargar los datos del semáforo.";
    console.error(err);
  } finally {
    loading.value = false;
  }
});

// Cargar datos del semáforo (simulado con JSON por ahora)
const cargarDatosSemaforo = async () => {
  // Aquí normalmente llamarías a tu API
  // const { data } = await api.get("/reportes/semaforo", { params: { id_casa: filtroCasa.value } })

  // Datos de ejemplo
  escuelas.value = [
    { id: 1, nombre: "Escuela Primaria 1", id_casa: 1, reporto_llegada: true, reporto_termino: true, clases: true },
    { id: 2, nombre: "Escuela Primaria 2", id_casa: 1, reporto_llegada: false, reporto_termino: false, clases: true },
    { id: 3, nombre: "Escuela Secundaria 1", id_casa: 2, reporto_llegada: true, reporto_termino: false, clases: true },
    { id: 4, nombre: "Escuela Jardín 1", id_casa: 3, reporto_llegada: true, reporto_termino: true, clases: false }
  ];
};

// Filtrar escuelas por casa
const escuelasFiltradas = computed(() => {
  return escuelas.value.filter(escuela => {
    return !filtroCasa.value || escuela.id_casa === Number(filtroCasa.value);
  });
});

// Obtener nombre de la casa por id_casa
const nombreCasa = (id) => {
  const casa = casasList.value.find(c => c.id_casa === id);
  return casa ? casa.nombre_completo : "Sin casa asignada";
};

// Navegar a detalles
const verDetalles = (escuela) => {
  router.push(`/reportes/detalle/${escuela.id}`);
};
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 py-8">
      <div class="text-center mb-8">
        <h1 class="titulo-1 text-guinda-100">Semáforo de Reportes</h1>
        <p class="cuerpo-2 text-gris-80">Estado de reportes por escuela y Casa de Gobierno</p>
      </div>

      <!-- Filtro por Casa de Gobierno -->
      <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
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

      <!-- Tabla -->
      <div class="bg-white border-radio-4 sombra overflow-hidden">
        <table class="w-full">
          <thead class="bg-guinda-100 text-white">
            <tr>
              <th class="py-3 px-4 text-left">Escuela</th>
              <th class="py-3 px-4 text-center">Casa de Gobierno</th>
              <th class="py-3 px-4 text-center">Llegada</th>
              <th class="py-3 px-4 text-center">Término</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="escuela in escuelasFiltradas"
              :key="escuela.id"
              :class="escuela.reporto_llegada ? 'bg-verde-5' : 'bg-rojo-5'"
            >
              <td class="py-3 px-4 cuerpo-2 text-gris-100">{{ escuela.nombre }}</td>
              <td class="py-3 px-4 cuerpo-2 text-gris-80 text-center">
                {{ nombreCasa(escuela.id_casa) }}
              </td>
              <td class="py-3 px-4 text-center">
                <span
                  :class="[
                    'inline-block w-3 h-3 rounded-full',
                    escuela.reporto_llegada ? 'bg-verde-600' : 'bg-rojo-500'
                  ]"
                ></span>
              </td>
              <td class="py-3 px-4 text-center">
                <span
                  :class="[
                    'inline-block w-3 h-3 rounded-full',
                    escuela.reporto_termino ? 'bg-verde-600' : 'bg-rojo-500'
                  ]"
                ></span>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="escuelasFiltradas.length === 0" class="text-center py-8 cuerpo-2 text-gris-80">
          No hay escuelas que coincidan con el filtro.
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>