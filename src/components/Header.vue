<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useDeviceStore } from "@/stores/vistaDispositivo";
import { useUserStore } from "@/stores/persona";

defineProps({
  variant: {
    type: String,
    default: "normal",
    validator: (v) => ["normal", "titulo"].includes(v),
  },
});

const router = useRouter();
const authStore = useAuthStore();
const userStore = useUserStore();
const deviceStore = useDeviceStore();
const isMenuOpen = ref(false);

onMounted(async () => {
  if (authStore.checkAuth()) {
    await userStore.fetchUserData();
    await userStore.fetchModules();
    await userStore.fetchSchoolData();
  }
  // Resetear overflow al cargar
  resetBodyOverflow();
});

// Resetear overflow cuando el componente se destruye
onUnmounted(() => {
  resetBodyOverflow();
});

// Función para resetear el overflow del body
const resetBodyOverflow = () => {
  document.body.style.overflow = "auto";
};

const puedeVerForms = computed(() => userStore.forms?.length > 0);
const puedeVerVistas = computed(() => userStore.vist?.length > 0);

// Iconos para cada item del menú
const menuItems = ref([
  {
    name: "Inicio",
    path: "/",
    icon: "M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z",
  },
  {
    name: "Perfil",
    path: "/perfil",
    icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  },
]);

// Icono para cerrar sesión
const logoutIcon =
  "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1";

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value;
  // Mejor manejo del overflow
  document.body.style.overflow = isMenuOpen.value ? "hidden" : "auto";
};

// Cerrar menú y resetear overflow
const closeMenu = () => {
  isMenuOpen.value = false;
  document.body.style.overflow = "auto";
};

const handleLogout = async () => {
  try {
    await authStore.logout();
    closeMenu(); // Cerrar menú al hacer logout
    router.push("/inicio-sesion");
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
  }
};

// Computed para mostrar solo iconos en tablet
const showIconsOnly = computed(() => deviceStore.deviceType === "tablet");
</script>

<template>
  <header class="py-1 bg-marfil text-gris-100 px-6 sticky top-0 z-40 shadow-md">
    <!-- Versión normal del header -->
    <div v-if="variant === 'normal'" class="container mx-auto">
      <div class="flex justify-between items-center">
        <!-- Menú Hamburguesa (solo mobile) -->
        <div class="md:hidden">
          <button
            @click="toggleMenu"
            class="p-2 rounded-lg hover:bg-guinda-100 transition-colors"
            aria-label="Menú"
          >
            <div class="w-6 flex flex-col space-y-1.5">
              <span
                class="h-0.5 w-full bg-gris-100 transition-transform"
                :class="{ 'transform rotate-45 translate-y-2': isMenuOpen }"
              ></span>
              <span
                class="h-0.5 w-full bg-gris-100 transition-opacity"
                :class="{ 'opacity-0': isMenuOpen }"
              ></span>
              <span
                class="h-0.5 w-full bg-gris-100 transition-transform"
                :class="{ 'transform -rotate-45 -translate-y-2': isMenuOpen }"
              ></span>
            </div>
          </button>
        </div>

        <!-- Logo -->
        <div class="flex justify-center flex-1 md:flex-none md:justify-start">
          <router-link :to="'/'">
            <img
              src="@/assets/icons/logo-sapci-casasdegobierno.svg"
              alt="CDMX"
              class="w-100 max-h-12 object-contain"
            />
          </router-link>
        </div>

        <!-- Menú desktop/tablet -->
        <div class="hidden md:flex items-center space-x-1">
          <router-link
            v-for="item in menuItems"
            :key="item.name"
            :to="item.path"
            class="flex items-center gap-1.5 subtitulo-1 text-gris-100 px-3 py-2 rounded-lg hover:bg-guinda-100 hover:text-white transition-colors group"
            :title="showIconsOnly ? item.name : ''"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                :d="item.icon"
              />
            </svg>
            <span
              :class="{
                'sr-only': showIconsOnly,
                'lg:not-sr-only': !showIconsOnly,
              }"
            >
              {{ item.name }}
            </span>
          </router-link>

          <button
            @click="handleLogout"
            class="flex items-center gap-1.5 subtitulo-1 text-gris-100 px-3 py-2 rounded-lg hover:bg-guinda-100 hover:text-white transition-colors"
            :title="showIconsOnly ? 'Cerrar sesión' : ''"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                :d="logoutIcon"
              />
            </svg>
            <span
              :class="{
                'sr-only': showIconsOnly,
                'lg:not-sr-only': !showIconsOnly,
              }"
              >Salir</span
            >
          </button>
        </div>
      </div>

      <!-- Menú móvil -->
      <Transition
        enter-active-class="transition duration-300"
        enter-from-class="transform -translate-x-full"
        enter-to-class="transform translate-x-0"
        leave-active-class="transition duration-300"
        leave-from-class="transform translate-x-0"
        leave-to-class="transform -translate-x-full"
      >
        <div v-if="isMenuOpen" class="fixed inset-0 z-50 flex">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/50" @click="closeMenu"></div>

          <!-- Panel lateral -->
          <div
            class="relative z-10 bg-marfil w-4/5 max-w-sm shadow-2xl flex flex-col"
          >
            <div
              class="p-4 flex justify-between items-center border-b-3 border-dorado-100 bg-dorado"
            >
              <img
                src="../assets/icons/logo-sapci-casasdegobierno.svg"
                alt="CDMX"
                class="h-10"
              />
              <button
                @click="closeMenu"
                class="text-gris-100 text-2xl hover:text-guinda-100 transition-colors"
              >
                ✕
              </button>
            </div>

            <nav class="flex-1 p-4 bg-white">
              <ul class="space-y-3">
                <li v-for="item in menuItems" :key="item.name">
                  <router-link
                    :to="item.path"
                    @click="closeMenu"
                    class="flex items-center gap-4 titulo-2 text-gris-100 py-3 px-4 rounded-lg hover:bg-dorado-50 transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5 text-guinda-100"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        :d="item.icon"
                      />
                    </svg>
                    {{ item.name }}
                  </router-link>
                </li>
              </ul>
            </nav>

            <div class="p-4 bg-white border-t border-gray-100">
              <button
                @click="handleLogout"
                class="flex justify-center items-center gap-3 py-3 px-4 rounded-lg bg-guinda-100 text-white subtitulo-1 w-full hover:bg-guinda-200 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    :d="logoutIcon"
                  />
                </svg>
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Versión simplificada (solo título) -->
    <div v-if="variant === 'titulo'" class="container mx-auto">
      <div class="flex justify-center py-2">
        <img
          src="@/assets/icons/logo-sapci-cdmx-horizontal.svg"
          alt="CDMX"
          class="max-w-full md:w-100 max-h-10"
        />
      </div>
    </div>
  </header>
</template>