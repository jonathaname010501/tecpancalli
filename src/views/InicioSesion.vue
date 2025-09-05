<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import Boton from "@/components/Boton.vue";
import Footer from "@/components/Footer.vue";

const form = ref({
  usuario: "",
  cve: "",
});

const isLoading = ref(false);
const errorMessage = ref("");
const router = useRouter();
const authStore = useAuthStore();
const showPassword = ref(false);
const formContainer = ref(null);

const submitLogin = async () => {
  isLoading.value = true;
  errorMessage.value = "";

  try {
    await authStore.login(form.value);
    router.push("/");
  } catch (error) {
    errorMessage.value = error.message || "Error de conexión";
    console.error("Error completo:", error);
  } finally {
    isLoading.value = false;
  }
};

// ✅ Centrar el foco en el formulario al cargar
onMounted(() => {
  // Limpiar cualquier estado de error
  errorMessage.value = "";
  isLoading.value = false;
  
  // Centrar el foco en el primer campo del formulario
  nextTick(() => {
    const firstInput = formContainer.value?.querySelector('input');
    if (firstInput) {
      firstInput.focus();
    }
    
    // Opcional: hacer scroll al contenedor del formulario
    formContainer.value?.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'center' 
    });
  });
});

import { nextTick } from 'vue';
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <main class="flex-grow flex items-center justify-center p-4">
      <!-- ✅ Agregamos la referencia al contenedor -->
      <div 
        ref="formContainer"
        class="bg-marfil p-6 rounded-lg shadow-md w-full max-w-md"
        tabindex="-1"
      >
        <div class="container p-1 mb-3">
          <img
            src="/src//assets//icons/logo-sapci-casasdegobierno.svg"
            class=""
          />
        </div>
        <h1 class="titulo-1 mb-6 text-guinda-100 text-center">
          Inicio de sesión
        </h1>

        <!-- ✅ Solo un formulario -->
        <form @submit.prevent="submitLogin" class="space-y-4">
          <!-- Mensaje de error -->
          <div v-if="errorMessage" class="text-red-500 cuerpo-2">
            {{ errorMessage }}
          </div>

          <div class="space-y-2">
            <label class="cuerpo-2 text-guinda-100 block" for="user">
              Usuario
            </label>
            <input
              v-model="form.usuario"
              type="text"
              id="user"
              class="w-full p-2 border border-gris-20 rounded focus:outline-none focus:ring-2 focus:ring-dorado-100"
              placeholder="Escribe tu usuario"
              required
              :disabled="isLoading"
            />
          </div>

          <div class="space-y-2 relative">
            <label class="cuerpo-2 text-guinda-100 block" for="pass">
              Contraseña
            </label>
            <div class="relative">
              <input
                v-model="form.cve"
                :type="showPassword ? 'text' : 'password'"
                id="pass"
                class="w-full p-2 border border-gris-20 rounded focus:outline-none focus:ring-2 focus:ring-dorado-100 pr-10"
                placeholder="Escribe tu contraseña"
                required
                :disabled="isLoading"
              />
              <!-- Botón para mostrar/ocultar -->
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 flex items-center pr-3 text-gris-60 hover:text-gris-80 focus:outline-none"
                :disabled="isLoading"
              >
                <img
                  v-if="showPassword"
                  src="../assets/icons/OjoCerrado.svg"
                  alt="Ocultar contraseña"
                  class="w-5 h-5"
                />
                <img
                  v-else
                  src="../assets/icons/OjoAbierto.svg"
                  alt="Mostrar contraseña"
                  class="w-5 h-5"
                />
              </button>
            </div>
          </div>

          <div class="pt-4">
            <Boton
              variante="primario"
              tamano="grande"
              class="w-full"
              type="submit"
              :disabled="isLoading"
            >
              <span v-if="!isLoading">Ingresar</span>
              <span v-else>Procesando...</span>
            </Boton>
          </div>
        </form>
      </div>
    </main>
  </div>
  <Footer class="mt-auto" />
</template>