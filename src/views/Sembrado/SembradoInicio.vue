<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import ProgramaCard from "@/components/Card.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { ref, onMounted, computed } from "vue";

const authStore = useAuthStore();
const userStore = useUserStore();
const cargando = ref(true);

onMounted(async () => {
  if (authStore.checkAuth()) {
    await userStore.fetchUserData();
    await userStore.fetchModules();
  }
  cargando.value = false;
});

const puedeSembrar = computed(() => userStore.vist?.includes(4) ?? false);

</script>

<template>
  <Header variante="normal" />
  <main class="min-h-screen">
    
    <section class="text-center mx-auto py-5">
      <h1 class="titulo-1 text-guinda-100 mb-5">
        Sembrado de Orientadores de la Ciudad de México
      </h1>
    </section>

    <!-- Solo renderiza cuando no está cargando -->
    <section v-if="!cargando">
      <section v-if="puedeSembrar">
        <h2 class="titulo-2 mx-auto text-guinda-100 text-center">
          Sembrados
        </h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div 
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProgramaCard
              to="/sembrado/racimo"
              titulo="Racimo"
              descripcion="Sembrado de Educadores"
              colorFondo="bg-dorado-100"
            />

            <ProgramaCard
              to="/sembrado/uba"
              titulo="UBA"
              descripcion="Sembrado de Orientadores"
              colorFondo="bg-guinda-100"
            />
          </div>
        </div>
        <h2 class="titulo-2 mx-auto text-dorado-100 text-center">
            Listados
        </h2>
        <div class="wrapper mx-auto px-4 py-8 max-w-7xl">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProgramaCard
              to="/sembrado/disponibles"
              titulo="Disponibles"
              descripcion="Personas disponibles para ser sembradas."
              colorFondo="bg-verde-100"
            />
            <ProgramaCard
              to="/sembrado/listados"
              titulo="Por Casa de Gobierno"
              descripcion="Personas ya sembradas por Casa de Gobierno."
              colorFondo="bg-verde-100"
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
