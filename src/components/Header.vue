<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

defineProps({
  variant: {
    type: String,
    default: 'normal',
    validator: (v) => ['normal', 'titulo'].includes(v)
  }
});

const router = useRouter();
const authStore = useAuthStore();
const isMenuOpen = ref(false);
const menuItems = ref([
  { name: 'Inicio', path: '/' },
  { name: 'Recursos', path: '/recursos' },
  { name: 'Reportes', path: '/reportes' },
  { name: 'Perfil', path: '/perfil' }
]);

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value;
  document.body.style.overflow = isMenuOpen.value ? 'hidden' : 'auto';
};

const handleLogout = async () => {
  try {
    await authStore.logout();
    router.push('/inicio-sesion');
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
};
</script>
<template>
  <header class="py-1 bg-dorado text-gris-100 px-6">
    <!-- Versión normal del header (con menú) -->
    <div v-if="variant === 'normal'" class="container mx-auto">
      <div class="grid grid-cols-4 gap-4">
        <!-- Menú Hamburguesa - Ocupa columna 1 -->
        <div class="flex items-center justify-start md:hidden">
          <!-- Botón hamburguesa -->
          <button 
            @click="toggleMenu"
            class="p-2 focus:outline-none group"
            aria-label="Menú"
          >
            <div class="w-6 flex flex-col space-y-1.5">
              <span class="h-0.5 w-full bg-gris-100 transition-all duration-300 group-hover:bg-guinda-100"
                :class="{'transform rotate-45 translate-y-2': isMenuOpen}"></span>
              <span class="h-0.5 w-full bg-gris-100 transition-all duration-300 group-hover:bg-guinda-100"
                :class="{'opacity-0': isMenuOpen}"></span>
              <span class="h-0.5 w-full bg-gris-100 transition-all duration-300 group-hover:bg-guinda-100"
                :class="{'transform -rotate-45 -translate-y-2': isMenuOpen}"></span>
            </div>
          </button>

          <!-- Overlay oscuro detrás del menú -->
          <transition name="fade">
            <div 
              v-if="isMenuOpen"
              @click="toggleMenu"
              class="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            ></div>
          </transition>

          <!-- Menú Desplegable con animación -->
          <transition name="slide">
            <div 
              v-if="isMenuOpen"
              class="fixed inset-y-0 left-0 z-50 bg-marfil w-4/5 max-w-sm shadow-2xl"
            >
              <div class="h-full flex flex-col">
                <!-- Cabecera del menú móvil (logo + botón cerrar) -->
                <div class="p-4 flex justify-between items-center border-b border-gris-30">
                  <img
                    src="../assets/icons/logo-sapci-casasdegobierno.svg"
                    alt="CDMX"
                    class="h-8"
                  />
                  <button 
                    @click="toggleMenu"
                    class="text-gris-100 text-2xl transition-all duration-200 hover:text-[var(--guinda-100)] hover:scale-110"
                  >
                    ✕
                  </button>
                </div>
                
                <!-- Lista de opciones del menú -->
                <nav class="flex-1 p-4 overflow-y-auto">
                  <ul class="space-y-2">
                    <li v-for="(item, index) in menuItems" :key="item.name">
                      <transition
                        appear
                        :css="false"
                        @before-enter="(el) => {
                          el.style.opacity = 0;
                          el.style.transform = 'translateX(-20px)';
                          el.style.transitionDelay = `${index * 0.1}s`;
                        }"
                        @enter="(el) => {
                          el.style.opacity = 1;
                          el.style.transform = 'translateX(0)';
                        }"
                      >
                        <router-link
                          :to="item.path"
                          @click="toggleMenu"
                          class="subtitulo-1 text-gris-100 block py-3 px-4 rounded-lg transition-all duration-300
                                 hover:bg-guinda-100 hover:text-white hover:pl-6"
                        >
                          {{ item.name }}
                        </router-link>
                      </transition>
                    </li>
                  </ul>
                </nav>
                
                <!-- Pie del menú móvil (logo + botón cerrar sesión) -->
                <div class="p-4 border-t border-gris-30 flex flex-col gap-4">
                  <img
                    src="@/assets/icons/Glifo.svg"
                    alt="CDMX"
                    class="w-8 mx-auto transition-all duration-200 hover:scale-110 hover:filter hover:brightness-90"
                  />
                  <!-- Botón de cierre de sesión (mobile) -->
                  <button
                    @click="handleLogout"
                    class="flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-guinda-100 text-white
                           hover:bg-guinda-80 transition-colors duration-200"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              </div>
            </div>
          </transition>
        </div>

        <!-- Logo central -->
        <div class="col-span-2 flex items-center justify-center">
          <img
            src="@/assets/icons/logo-sapci-casasdegobierno.svg"
            alt="CDMX"
            class="mx-auto w-100"
          />
        </div>
        
        <!-- Menú desktop (oculto en mobile) -->
        <div class="hidden md:flex justify-around items-center">
          <router-link
            v-for="item in menuItems"
            :key="item.name"
            :to="item.path"
            class="subtitulo-1 text-gris-100 px-3 py-1 rounded-lg transition-colors duration-200
                   hover:bg-guinda-100 hover:text-white"
          >
            {{ item.name }}
          </router-link>
          
          <!-- Botón de cierre de sesión (desktop) -->
          <button
            @click="handleLogout"
            class="flex items-center gap-1 subtitulo-1 text-gris-100 px-3 py-1 rounded-lg transition-colors duration-200
                   hover:bg-guinda-100 hover:text-white"
            title="Cerrar sesión"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span class="hidden lg:inline">Salir</span>
          </button>
        </div>
        
        <!-- Glifo solo en mobile -->
        <div class="md:hidden flex justify-end">
          <img
            src="@/assets/icons/Glifo.svg"
            alt="CDMX"
            class="w-10 transition-all duration-200 hover:filter hover:brightness-90"
          />
        </div>
      </div>
    </div>
    
    <!-- Versión simplificada del header (solo título) -->
    <div v-if="variant === 'titulo'" class="container mx-auto">
      <div class="col-span-2 flex items-center justify-center">
        <img
          src="@/assets/icons/logo-sapci-cdmx-horizontal.svg"
          alt="CDMX"
          class="mx-auto max-w-full md:w-100"
        />
      </div>
    </div>
  </header>
</template>

<style scoped>
/* Animación para el overlay de fondo */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Animación para el menú deslizante */
.slide-enter-active {
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}

/* Efecto hover para el glifo */
.hover\:brightness-90:hover {
  filter: brightness(90%);
}

/* Estilos adicionales para el botón de logout */
.hover\:bg-guinda-80:hover {
  background-color: var(--guinda-80);
}
</style>