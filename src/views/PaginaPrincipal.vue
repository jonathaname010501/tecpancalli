<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import ProgramaCard from "@/components/Card.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { ref, onMounted, computed } from "vue";

import portada1 from "@/assets/images/portada.jpg";
import portada2 from "@/assets/images/portada-2.jpg";
import portada3 from "@/assets/images/portada-3.jpg";

const authStore = useAuthStore();
const userStore = useUserStore();
const horaActual = ref("");
const saludo = ref("");
const cargando = ref(true);

const actualizarHora = () => {
  const ahora = new Date();
  const horas = ahora.getHours();
  const minutos = ahora.getMinutes().toString().padStart(2, "0");

  horaActual.value = `${ahora.getHours()}:${minutos}`;

  if (horas < 12) {
    saludo.value = "Buenos días ";
  } else if (horas >= 12 && horas < 19) {
    saludo.value = "Buenas tardes ";
  } else {
    saludo.value = "Buenas noches ";
  }
};

onMounted(async () => {
  if (authStore.checkAuth()) {
    await userStore.fetchUserData();
    await userStore.fetchModules();
    await userStore.fetchSchoolData();
  }
  actualizarHora();
  cargando.value = false;
});

const puedeVerForms = computed(() => (userStore.forms ? true : false));
const puedeVerVistas = computed(() => (userStore.vist ? true : false));

const puedeVerLlegada = computed(() => userStore.forms?.includes(1) ?? false);
const puedeVerTermino = computed(() => userStore.forms?.includes(2) ?? false);
const puedeVerFueraDeHorario = computed(
  () => userStore.forms?.includes(3) ?? false
);
</script>

<template>
  <Header variante="normal" />
  <main class="min-h-screen">
    {{ userStore }}
    <section class="text-center mx-auto py-5">
      <h1 class="titulo-1 text-guinda-100 mb-5">
        {{ saludo }} {{ userStore.nombre || "Usuario" }}
      </h1>
      <h2 class="titulo-2 text-dorado-100">
        ¡Bienvenido al portal de Casas de Gobierno!
      </h2>
    </section>

    <!-- Solo renderiza cuando no está cargando -->
    <section v-if="!cargando">
      <section v-if="puedeVerForms">
        <h2 class="titulo-2 mx-auto text-guinda-100 text-center">
          Formularios
        </h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- ✅ Tarjetas con permisos seguros -->
            <ProgramaCard
              v-if="puedeVerLlegada"
              to="/auxilio-escolar/llegada"
              :imagen-fondo="portada2"
              titulo="Auxilio Escolar"
              descripcion="Reporte de Llegada"
            />

            <ProgramaCard
              v-if="puedeVerTermino"
              to="/auxilio-escolar/termino"
              :imagen-fondo="portada3"
              titulo="Auxilio Escolar"
              descripcion="Reporte de Término"
            />

            <ProgramaCard
              v-if="puedeVerFueraDeHorario"
              to="/AuxilioEscolar/FueraDeHorario"
              :imagen-fondo="portada1"
              titulo="Reporte Fuera de Horario"
              descripcion="Reporta incidencias fuera de tu jornada."
            />
          </div>
        </div>
      </section>
      <section v-if="puedeVerVistas">
        <h2 class="titulo-2 mx-auto text-dorado-100 text-center">
          Tableros de Reportes
        </h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProgramaCard
              to="/AuxilioEscolar/Semaforo"
              titulo="Semáforo"
              descripcion="Reporte al momento de Auxilio Escolar."
            />
            <ProgramaCard
              to="/AuxilioEscolar/Historial"
              titulo="Historial"
              descripcion="Listado histórico de reportes de Axilio Escolar."
            />
            <ProgramaCard
              to="/AuxilioEscolar/Extraordinario"
              titulo="Reporte Extraórdinario"
              descripcion="Reporte de término fuera de horario."
            />
          </div>
        </div>
      </section>
    </section>
    <!-- Opcional: Muestra un loader mientras carga -->
    <div v-else class="flex justify-center py-10">
      <p>Cargando programas...</p>
    </div>
  </main>

  <Footer class="mt-auto" />
</template>

<style>
.wrapper {
  width: 100%;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.wrapper > .grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  justify-items: center;
}

.auto-rows-fr {
  grid-auto-rows: 1fr;
}
</style>
