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

if (!authStore.token) {
  router.push("/inicio-sesion");
}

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

const puedeVerFormGeneral = computed(() => {
  const tieneEnVist = userStore.vist?.includes(5);
  const tieneEnForms = userStore.forms?.includes(5);
  return tieneEnVist || tieneEnForms;
});

const puedeVerAuxilioEscolar = computed(() => {
  const permisosAuxilioEscolarVistas = [1, 2];
  const permisosAuxilioEscolarForms = [1, 2, 3];

  const tieneVistas = userStore.vist?.some((id) =>
    permisosAuxilioEscolarVistas.includes(id)
  );
  const tieneForms = userStore.forms?.some((id) =>
    permisosAuxilioEscolarForms.includes(id)
  );

  return tieneVistas || tieneForms;
});

const puedeVerBoveda = computed(() => {
  const permisosBoveda = [3, 5];
  return userStore.vist?.some((id) => permisosBoveda.includes(id));
});

const bovedaSUser = computed(() => {
  const permisosBovedaSuper = [4];
  return userStore.vist?.some((id) => permisosBovedaSuper.includes(id));
});

const tieneAccesoAProgramas = computed(() => {
  return puedeVerAuxilioEscolar.value || puedeVerBoveda.value;
});

const puedeVerSembrado = computed(() => userStore.vist?.includes(6));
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

    <section v-if="!cargando">
      <section v-if="puedeVerAuxilioEscolar">
        <h2 class="titulo-2 mx-auto text-guinda-100 text-center">Programas</h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div class="grid grid-cols-1 gap-6">
            <ProgramaCard to="/auxilio-escolar/auxescinicio" :imagen-fondo="portada3" titulo="Auxilio Escolar"
              descripcion="Accede a los formularios y reportes del programa." />
          </div>
        </div>
      </section>

      <section v-if="puedeVerBoveda">
        <h2 class="titulo-2 mx-auto text-dorado-100 text-center">Otros</h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div class="grid grid-cols-1 gap-6">
            <ProgramaCard to="/boveda" titulo="Bóveda Digital" descripcion="Guarda archivos de forma centralizada." />
            <ProgramaCard v-if="bovedaSUser" to="/bovedasusuario" titulo="Bóveda Digital: Super Usuario"
              descripcion="Consulta los archivos guardados." />
          </div>
        </div>
      </section>
      <section class="wrapper mx-auto px-4 py-8 max-w-7xl" v-if="puedeVerSembrado">
        <ProgramaCard to="/sembrado/sinicio" titulo="Sembrado" descripcion="Siembra Orientadores y Educadores."
          colorFondo="bg-dorado-100" />
      </section>

      <section v-if="puedeVerFormGeneral" class="wrapper mx-auto px-4 py-8 max-w-7xl">
        <div class="grid grid-cols-1 gap-6">
          <ProgramaCard to="/formularios/general" titulo="Solicitudes"
            descripcion="Casa de Gobierno" colorFondo="bg-guinda-100" />
            <ProgramaCard to="/solicitudes" titulo="Listado de Solicitudes"
            descripcion="Revisa las solicitudes generadas" colorFondo="bg-dorado-100" />
        </div>
      </section>

      <section v-if="!puedeVerAuxilioEscolar && !puedeVerBoveda && !puedeVerFormGeneral" class="text-center py-10">
        <div class="max-w-2xl mx-auto">
          <h3 class="titulo-3 text-guinda-100 mb-4">
            No tienes programas asignados
          </h3>
          <p class="text-gray-600">
            Actualmente no tienes acceso a ningún programa. Contacta con el
            administrador del sistema para que te asigne los permisos
            necesarios.
          </p>
        </div>
      </section>
    </section>

    <!-- Loader -->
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

.wrapper>.grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  justify-items: center;
}

.auto-rows-fr {
  grid-auto-rows: 1fr;
}
</style>
