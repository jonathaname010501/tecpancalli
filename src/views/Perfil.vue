<script setup>
import Header from "../components/Header.vue";
import Footer from "../components/Footer.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { onMounted } from "vue";

const authStore = useAuthStore();
const userStore = useUserStore();

console.log("Token en Perfil:", authStore.token);

onMounted(async () => {
  if (authStore.checkAuth()) {
    await userStore.fetchUserData();
    console.log(userStore.nombre);
  }
});

console.log(userStore.id_persona);

</script>

<template>
  <Header variante="normal" />

  <div class="min-h-screen flex flex-col">
    <main
      class="flex-grow mx-auto px-[var(--espacio-16)] py-[var(--espacio-24)] w-full max-w-7xl space-y-[var(--espacio-24)]"
    >
      <!-- Título principal -->
      <h1 class="text-center titulo-1 mb-[var(--espacio-24)] text-guinda-100">
        ¡Bienvenido a tu perfil!
      </h1>
      <div>
        <h1> {{ userStore }}</h1>
        <!-- Más datos del usuario -->
      </div>
    </main>
  </div>
  <Footer class="mt-auto" />
</template>
