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

const puedeVerForms = computed(() => userStore.forms?.length > 0);
const puedeVerVistas = computed(() => userStore.vist?.length > 0);
const puedeVerBoveda = computed(() => userStore.vist.includes(3));
const bovedaSUser = computed(() => userStore.vist.includes(4));
</script>

<template>
  <Header variante="normal" />
  <main class="min-h-screen">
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
      <section v-if="puedeVerForms || puedeVerVistas">
        <h2 class="titulo-2 mx-auto text-guinda-100 text-center">
          Programas
        </h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div class="grid grid-cols-1 gap-6">

            <ProgramaCard
              to="/auxilio-escolar/auxescinicio"
              :imagen-fondo="portada1"
              titulo="Auxilio Escolar"
              descripcion="Accede a los formularios para reportar Gestiones Urbanas e Incidencias"
            />
          </div>
        </div>

      </section>
      <!-- Vista a Boveda Digital -->
      <section v-if="puedeVerBoveda">
        <h2 class="titulo-2 mx-auto text-dorado-100 text-center">
          Otros
        </h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div class="grid grid-cols-1 gap-6">

            <ProgramaCard
              to="/boveda"
              titulo="Bóveda Dígital"
              descripcion="Guarda archivos de forma centralizada."
            />
            <ProgramaCard v-if="bovedaSUser"
              to="/bovedasusuario"
              titulo="Bóveda Dígital: Super Usuario"
              descripcion="Consulta los archivos guardados."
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
