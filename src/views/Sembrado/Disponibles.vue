<script setup>
import Header from "../components/Header.vue";
import Footer from "../components/Footer.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { onMounted } from "vue";

const authStore = useAuthStore();
const userStore = useUserStore();

onMounted(async () => {
  if (authStore.checkAuth()) {
    await userStore.fetchUserData();
    await userStore.fetchModules();
  }
});
</script>
<template>
  <Header variante="normal" />
  <main class="min-h-screen">
    
    <section class="text-center mx-auto py-5">
      <h1 class="titulo-1 text-guinda-100 mb-5">
        Seccion vacia.
      </h1>
    </section>

  </main>

  <Footer class="mt-auto" />
</template>