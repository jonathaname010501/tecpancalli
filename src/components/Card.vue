<!-- ProgramaCard.vue -->
<script setup>
import { computed } from 'vue'

const props = defineProps({
  // Ruta para el RouterLink
  to: {
    type: [String, Object],
    required: true
  },
  // Imagen de fondo opcional
  imagenFondo: {
    type: String,
    default: ''
  },
  // Color de fondo como fallback o alternativa
  colorFondo: {
    type: String,
    default: 'bg-guinda-100' // Usa una clase de Tailwind por defecto
  },
  // Título y descripción como alternativa a slots (opcional)
  titulo: {
    type: String,
    default: ''
  },
  descripcion: {
    type: String,
    default: ''
  },
  // Nueva prop: disabled
  disabled: {
    type: Boolean,
    default: false
  }
})

// Calcular la ruta final: si está deshabilitado, no navega
const linkTo = computed(() => (props.disabled ? null : props.to))

// Clase condicional para estado deshabilitado
const cardClasses = computed(() => ({
  'opacity-60 cursor-not-allowed pointer-events-none': props.disabled,
  'hover:transform hover:translate-y-[-2px] hover:shadow-lg': !props.disabled
}))
</script>

<template>
  <RouterLink
    v-slot="{ navigate }"
    :to="linkTo"
    custom
  >
    <div
      :class="[
        'block rounded-md card text-gris-10 shadow-md w-full p-12 mx-auto border border-gris-20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gris-100/50',
        // Aplicar colorFondo por defecto, pero se sobrescribe si hay imagen
        imagenFondo ? '' : colorFondo,
        cardClasses
      ]"
      :style="
        imagenFondo
          ? {
              backgroundImage: `url(${imagenFondo})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }
          : {}
      "
      @click="disabled ? null : navigate()"
      role="link"
      :tabindex="disabled ? -1 : 0"
      class="relative"
    >
      <!-- Overlay oscuro solo si hay imagen de fondo (para mejorar legibilidad del texto blanco) -->
      <div
        v-if="imagenFondo"
        class="absolute inset-0 bg-black/30 pointer-events-none"
      ></div>

      <div class="relative z-10">
        <!-- Título -->
        <div
          class="text-center titulo-1 leading-[var(--titulo-2-leading)] mb-[var(--espacio-16)] font-[var(--font-titulo)] text-white"
        >
          <slot name="titulo">
            {{ titulo || "Título del Programa Social" }}
          </slot>
        </div>

        <!-- Descripción -->
        <div
          class="text-center mb-[var(--espacio-24)] subtitulo-1 leading-[var(--cuerpo-2-leading)] font-[var(--font-contenido)] text-white"
        >
          <slot name="descripcion">
            {{ descripcion || "Breve descripción de un programa social para los participantes." }}
          </slot>
        </div>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.card {
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

/* Evitar hover cuando está deshabilitado */
.card:not(.opacity-60):hover {
  transform: translateY(-2px);
  box-shadow: var(--sombra-x) calc(var(--sombra-y) + 2px) var(--sombra-blur) var(--sombra-color);
}
</style>