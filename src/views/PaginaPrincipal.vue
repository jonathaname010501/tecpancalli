<script setup>
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue"
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { onMounted } from "vue";

const authStore = useAuthStore();
const userStore = useUserStore();

console.log("Token en Perfil:", authStore.token);

onMounted(async () => {
  if (authStore.checkAuth()) {
    await userStore.fetchUserData();
    
  }
});

</script>

<template>
  <Header variante="normal" />

  <div class="min-h-screen flex flex-col">
    <main
      class="flex-grow mx-auto px-[var(--espacio-16)] py-[var(--espacio-24)] w-full max-w-7xl space-y-[var(--espacio-24)]"
    >
      <!-- Título principal -->
      <h1
        class="text-center titulo-1 mb-[var(--espacio-24)] text-guinda-100"
      >
        ¡Bienvenido al portal de reportes!
      </h1>

      <!-- Sección de tarjetas -->
      <section class="space-y-[var(--espacio-24)]">
        <h2
          class="text-[var(--titulo-2-size)] leading-[var(--titulo-2-leading)] font-[var(--font-titulo)] text-center"
        >
          Nuestros programas sociales
        </h2>

      </section>

      <!-- CTA Principal -->
       <p class="titulo-2 text-center text-dorado-100">Auxilio Escolar</p>
      <div class="bg-marfil p-3 shadow">
        <div class="text-center mb-5">
        <router-link to="/auxilio-escolar/llegada">
          <Boton
            variante="primario"
            tamano="grande"
            class="w-full md:w-auto px-[var(--espacio-48)]"
          >
            Auxilio Escolar: Llegada
          </Boton>
        </router-link>
      </div>

      <div class="text-center">
        <router-link to="/auxilio-escolar/termino">
          <Boton
            variante="primario"
            tamano="grande"
            class="w-full md:w-auto px-[var(--espacio-48)]"
          >
            Auxilio Escolar: Término
          </Boton>
        </router-link>
      </div>
      </div>

    </main>
  </div>
  <Footer class="mt-auto" />
</template>
