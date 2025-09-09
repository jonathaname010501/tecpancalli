<script setup>
import { ref, watch } from 'vue';
import Boton from '@/components/Boton.vue';

const props = defineProps({
  mostrar: {
    type: Boolean,
    default: false
  },
  titulo: {
    type: String,
    default: 'Confirmación'
  },
  mensaje: {
    type: String,
    default: ''
  },
  tipo: {
    type: String,
    default: 'confirmar', // 'alerta', 'confirmar', 'informacion'
    validator: (value) => ['alerta', 'confirmar', 'informacion'].includes(value)
  },
  cargando: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['cerrar', 'confirmar', 'cancelar']);

const showModal = ref(false);

// Sincronizar con la prop mostrar
watch(() => props.mostrar, (newValue) => {
  showModal.value = newValue;
});

const cerrarModal = () => {
  showModal.value = false;
  emit('cerrar');
};

const confirmar = () => {
  emit('confirmar');
};

const cancelar = () => {
  showModal.value = false;
  emit('cancelar');
};

// Prevenir cerrar con Escape o haciendo clic fuera
const handleBackdropClick = (event) => {
  if (event.target === event.currentTarget) {
    // No cerrar automáticamente, solo con botones o X
  }
};
</script>

<template>
  <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" @click="handleBackdropClick">
    <div class="bg-blanco rounded-lg shadow-xl max-w-md w-full p-6 relative">
      <!-- Botón de cerrar (X) -->
      <button 
        @click="cerrarModal"
        class="absolute top-4 right-4 text-gris-60 hover:text-gris-100 transition-colors"
        :disabled="cargando"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>

      <div class="text-center">
        <!-- Icono según tipo -->
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4"
             :class="{
               'bg-amarillo-100': tipo === 'alerta',
               'bg-azul-100': tipo === 'confirmar',
               'bg-verde-100': tipo === 'informacion'
             }">
          <svg v-if="tipo === 'alerta'" class="h-6 w-6 text-amarillo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <svg v-else-if="tipo === 'confirmar'" class="h-6 w-6 text-azul-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
          </svg>
          <svg v-else class="h-6 w-6 text-verde-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <h3 class="titulo-2 text-gris-100 mb-2">{{ titulo }}</h3>
        <p class="cuerpo-2 text-gris-80 mb-6">{{ mensaje }}</p>
        
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <!-- Botones según tipo -->
          <template v-if="tipo === 'alerta'">
            <Boton
              variante="primario"
              tamano="mediano"
              @click="confirmar"
              :loading="cargando"
            >
              Aceptar
            </Boton>
          </template>
          
          <template v-else-if="tipo === 'confirmar'">
            <Boton
              variante="secundario"
              tamano="mediano"
              @click="cancelar"
              :disabled="cargando"
            >
              Cancelar
            </Boton>
            <Boton
              variante="primario"
              tamano="mediano"
              @click="confirmar"
              :loading="cargando"
            >
              Confirmar
            </Boton>
          </template>
          
          <template v-else>
            <Boton
              variante="primario"
              tamano="mediano"
              @click="confirmar"
              :loading="cargando"
            >
              Aceptar
            </Boton>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>