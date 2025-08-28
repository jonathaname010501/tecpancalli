<script setup>
import { onMounted, computed, ref } from "vue";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { useSemaforoStore } from "@/stores/semaforo";
import casas from "@/assets/data/casas.json"; // [{ id_casa, nombre_completo }]

const userStore = useUserStore();
const authStore = useAuthStore();
const semaforoStore = useSemaforoStore();

// Filtro por casa
const filtroCasa = ref("");

// Lista de casas
const casasList = ref(casas);

// Preseleccionar casa del usuario al montar
onMounted(async () => {
  try {
    if (!userStore.id_escuela) {
      await userStore.fetchUserData();
    }

    // ✅ Si el usuario tiene casa, preseleccionamos su id_casa
    if (userStore.casa) {
      const casaMatch = casasList.value.find(c => c.nombre_completo === userStore.casa);
      if (casaMatch) {
        filtroCasa.value = casaMatch.id_casa;
      }
    }

    // Cargar todos los datos
    await semaforoStore.cargarDatosSemaforo();
  } catch (err) {
    console.error("Error al cargar datos:", err);
  }
});

// ✅ Filtrar escuelas por id_casa
const escuelasFiltradas = computed(() => {
  const id = filtroCasa.value;
  if (!id) return semaforoStore.escuelas;

  return semaforoStore.escuelas.filter(escuela => escuela.id_casa === Number(id));
});

// ✅ Obtener nombre de la casa por id_casa
const nombreCasa = (id) => {
  const casa = casasList.value.find(c => c.id_casa === id);
  return casa ? casa.nombre_completo : "Sin casa";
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
          <!-- ✅ Siempre mostrar "TODAS LAS CASAS" -->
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

      <!-- Estado de carga -->
      <div v-if="semaforoStore.loading" class="text-center py-8">
        <p class="cuerpo-2 text-gris-80">Cargando escuelas...</p>
      </div>

      <!-- Error -->
      <div v-else-if="semaforoStore.error" class="text-center py-8 text-rojo-600">
        <p>{{ semaforoStore.error }}</p>
      </div>

      <!-- Tabla -->
      <div v-else class="bg-white border-radio-4 sombra overflow-hidden">
        <table class="w-full">
          <thead class="bg-guinda-100 text-white">
            <tr>
              <th class="py-3 px-4 text-left">Nombre escuela</th>
              <th class="py-3 px-4 text-left">Orientador</th>
              <th class="py-3 px-4 text-center">Casa asignada</th>
              <th class="py-3 px-4 text-center">Llegada</th>
              <th class="py-3 px-4 text-center">Término</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="escuela in escuelasFiltradas"
              :key="`${escuela.id_casa}-${escuela.nombre}`"
              class="hover:bg-gris-5 transition-colors"
            >
              <td class="py-3 px-4 cuerpo-2 text-gris-100 font-medium">{{ escuela.nombre }}</td>
              <td class="py-3 px-4 cuerpo-2 text-gris-80">{{ escuela.persona }}</td>
              <td class="py-3 px-4 cuerpo-2 text-gris-60 text-center">{{ nombreCasa(escuela.id_casa) }}</td>
              <td class="py-3 px-4 text-center">
                <span
                  :class="[
                    'inline-block w-3 h-3 rounded-full',
                    escuela.reporto_llegada ? 'bg-verde-100' : 'bg-rojo-100'
                  ]"
                  :title="escuela.ultima_llegada ? new Date(escuela.ultima_llegada).toLocaleDateString() : 'No reportado'"
                ></span>
              </td>
              <td class="py-3 px-4 text-center">
                <span
                  :class="[
                    'inline-block w-3 h-3 rounded-full',
                    escuela.reporto_termino ? 'bg-verde-100' : 'bg-rojo-100'
                  ]"
                  :title="escuela.ultimo_termino ? new Date(escuela.ultimo_termino).toLocaleDateString() : 'No reportado'"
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