<script setup>
import Header from "../components/Header.vue";
import Footer from "../components/Footer.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { onMounted } from "vue";
import casas from "@/assets/data/delegaciones.json";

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
  <div class="min-h-screen flex flex-col">
    {{ userStore }}
    <main
      class="flex-grow mx-auto px-[var(--espacio-16)] py-[var(--espacio-24)] w-full max-w-7xl space-y-[var(--espacio-24)]"
    >
      <!-- Título principal -->
      <h1 class="text-center titulo-1 mb-[var(--espacio-24)] text-guinda-100">
        ¡Bienvenido a tu perfil!
      </h1>
      <div class="m-3 card gap-5 sombra">
        <div class="rounded-t mx-auto bg-gris-10 text-marfil p-5">
          <div class="flex justify-around items-center">
            <div class="bg-white rounded-lg w-60 h-60 md:w-80 md:h-80 flex items-center justify-center">
              <img
                src="../assets/icons/Avatar.svg"
                alt="Avatar"
                class="w-50 md:w-70"
              />
            </div>
            <img
              src="../assets/icons/logo-cdmx-vertical.svg"
              alt="Logo CDMX"
              class="w-45 md:w-70"
            />
          </div>
        </div>
        <div class="mx-auto bg-guinda-100 text-marfil p-5 text-center">
          <h1 class="titulo-1">
            {{ userStore.nombre }} <br />
            {{ userStore.pap }} {{ userStore.sap }}
          </h1>
        </div>
        <div class="mx-auto bg-dorado-100 text-marfil p-5 text-center">
          <h2 class="cuerpo-2">{{ userStore.casa ? "CASA DE GOBIERNO:" : "ESTRUCTURA" }}</h2>
          <h2 class="titulo-2">
             {{ userStore.casa ? (casas.find(c => c.id_casa === userStore.casa)?.nombre_completo || "CIUDAD DE MÉXICO") : "CIUDAD DE MÉXICO" }}
          </h2>
        </div>
        <div
          class="rounded-b mx-auto bg-gris-10 text-guinda-100 p-5 text-center"
        >
          <h3 class="titulo-2">
            {{ userStore.telefono ? userStore.telefono : "S/N" }}
          </h3>
        </div>
        <div
          v-if="userStore.nombre_escuela"
          class="rounded-b mx-auto bg-guinda-100 text-gris-10 p-5 text-center"
        >
          <h2 class="cuerpo-2">ESCUELA ASIGNADA:</h2>
          <h3 class="titulo-2">{{ userStore.nombre_escuela }}</h3>
        </div>
      </div>
    </main>
  </div>
  <Footer class="mt-auto" />
</template>
