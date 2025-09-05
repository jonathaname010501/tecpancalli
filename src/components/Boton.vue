<template>
  <button
    :class="[
      'btn',
      `btn--${variante}`,
      `btn--${tamano}`,
      { 
        'btn--deshabilitado': deshabilitado,
        'btn--cargando': cargando,
        'btn--bloque': bloque,
        'btn--elevado': elevado
      }
    ]"
    :disabled="deshabilitado || cargando"
    :aria-busy="cargando ? 'true' : 'false'"
    :aria-disabled="deshabilitado ? 'true' : 'false'"
    @click="manejarClick"
    :type="tipo"
  >
    <span v-if="cargando" class="btn__cargador" aria-hidden="true"></span>
    <span class="btn__contenido" :class="{ 'opacity-0': cargando }">
      <slot></slot>
    </span>
  </button>
</template>

<script setup>
const emit = defineEmits(['click']);

const props = defineProps({
  variante: {
    type: String,
    default: 'primario',
    validator: (v) => ['primario', 'secundario', 'terciario', 'peligro', 'exito', 'texto'].includes(v)
  },
  tamano: {
    type: String,
    default: 'mediano',
    validator: (v) => ['micro', 'pequeno', 'mediano', 'grande'].includes(v)
  },
  deshabilitado: {
    type: Boolean,
    default: false
  },
  cargando: {
    type: Boolean,
    default: false
  },
  bloque: {
    type: Boolean,
    default: false,
    description: 'Hace que el botón ocupe todo el ancho disponible'
  },
  elevado: {
    type: Boolean,
    default: false,
    description: 'Agrega sombra para efecto elevado'
  },
  tipo: {
    type: String,
    default: 'button',
    validator: (v) => ['button', 'submit', 'reset'].includes(v)
  }
});

const manejarClick = (e) => {
  if (!props.deshabilitado && !props.cargando) {
    emit('click', e);
  }
};
</script>

<style scoped>
.btn {
  /* Reset base */
  font-family: inherit;
  font-weight: 500;
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  text-decoration: none;
  vertical-align: middle;
  user-select: none;
  white-space: nowrap;
  transition: all 250ms cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  transform: translateZ(0); /* Hardware acceleration */
  
  /* Base border radius */
  border-radius: var(--border-radius-md);
  
  /* Prevent text selection */
  -webkit-tap-highlight-color: transparent;
}

/* Fuentes específicas */
.btn--primario,
.btn--peligro,
.btn--exito {
  font-family: var(--font-titulo);
  font-weight: 600;
}

.btn--secundario,
.btn--terciario,
.btn--texto {
  font-family: var(--font-contenido);
  font-weight: 500;
}

/* Tamaños mejorados */
.btn--micro {
  padding: var(--espacio-1) var(--espacio-2);
  font-size: var(--cuerpo-4-size);
  line-height: 1.2;
  min-height: 24px;
}

.btn--pequeno {
  padding: var(--espacio-2) var(--espacio-4);
  font-size: var(--cuerpo-3-size);
  line-height: 1.25;
  min-height: 32px;
}

.btn--mediano {
  padding: var(--espacio-3) var(--espacio-5);
  font-size: var(--cuerpo-2-size);
  line-height: 1.4;
  min-height: 40px;
}

.btn--grande {
  padding: var(--espacio-4) var(--espacio-6);
  font-size: var(--cuerpo-1-size);
  line-height: 1.5;
  min-height: 48px;
}

/* Variantes de color mejoradas */
.btn--primario {
  background-color: var(--color-guinda-100);
  color: var(--color-blanco);
  box-shadow: 0 1px 2px rgba(157, 33, 72, 0.1);
}

.btn--primario:hover:not(.btn--deshabilitado, .btn--cargando) {
  background-color: #7a1a38; /* Darker shade */
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(157, 33, 72, 0.2);
}

.btn--primario:active:not(.btn--deshabilitado, .btn--cargando) {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(157, 33, 72, 0.15);
}

.btn--primario:focus-visible {
  outline: 2px solid var(--color-guinda-100);
  outline-offset: 2px;
}

.btn--secundario {
  background-color: var(--color-blanco);
  color: var(--color-guinda-100);
  border: 1px solid var(--color-guinda-100);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.btn--secundario:hover:not(.btn--deshabilitado, .btn--cargando) {
  background-color: #fdf2f5;
  border-color: #7a1a38;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.btn--secundario:active:not(.btn--deshabilitado, .btn--cargando) {
  transform: translateY(0);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.btn--secundario:focus-visible {
  outline: 2px solid var(--color-guinda-100);
  outline-offset: 2px;
}

.btn--terciario {
  background-color: transparent;
  color: var(--color-gris-100);
  border: 1px solid var(--color-gris-40);
}

.btn--terciario:hover:not(.btn--deshabilitado, .btn--cargando) {
  background-color: var(--color-gris-10);
  border-color: var(--color-gris-60);
  color: var(--color-gris-100);
}

.btn--terciario:active:not(.btn--deshabilitado, .btn--cargando) {
  background-color: var(--color-gris-20);
}

.btn--terciario:focus-visible {
  outline: 2px solid var(--color-gris-100);
  outline-offset: 2px;
}

.btn--texto {
  background-color: transparent;
  color: var(--color-guinda-100);
  padding: var(--espacio-3) var(--espacio-2);
}

.btn--texto:hover:not(.btn--deshabilitado, .btn--cargando) {
  background-color: rgba(157, 33, 72, 0.08);
  color: #7a1a38;
}

.btn--texto:active:not(.btn--deshabilitado, .btn--cargando) {
  background-color: rgba(157, 33, 72, 0.12);
}

.btn--peligro {
  background-color: var(--color-rojo-100);
  color: var(--color-blanco);
  box-shadow: 0 1px 2px rgba(229, 7, 76, 0.1);
}

.btn--peligro:hover:not(.btn--deshabilitado, .btn--cargando) {
  background-color: #b8063d;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(229, 7, 76, 0.2);
}

.btn--peligro:active:not(.btn--deshabilitado, .btn--cargando) {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(229, 7, 76, 0.15);
}

.btn--peligro:focus-visible {
  outline: 2px solid var(--color-rojo-100);
  outline-offset: 2px;
}

.btn--exito {
  background-color: var(--color-verde-100);
  color: var(--color-blanco);
  box-shadow: 0 1px 2px rgba(2, 122, 53, 0.1);
}

.btn--exito:hover:not(.btn--deshabilitado, .btn--cargando) {
  background-color: #015a27;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(2, 122, 53, 0.2);
}

.btn--exito:active:not(.btn--deshabilitado, .btn--cargando) {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(2, 122, 53, 0.15);
}

.btn--exito:focus-visible {
  outline: 2px solid var(--color-verde-100);
  outline-offset: 2px;
}

/* Estados mejorados */
.btn--deshabilitado {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.btn--cargando {
  cursor: wait;
  pointer-events: none;
}

.btn--bloque {
  width: 100%;
  display: flex;
}

.btn--elevado {
  box-shadow: var(--sombra);
}

.btn--elevado:hover:not(.btn--deshabilitado, .btn--cargando) {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

/* Spinner de carga mejorado */
.btn__cargador {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  margin-right: var(--espacio-2);
}

.btn--micro .btn__cargador {
  width: 0.75rem;
  height: 0.75rem;
  border-width: 1.5px;
}

.btn--grande .btn__cargador {
  width: 1.25rem;
  height: 1.25rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Efecto ripple (opcional) */
.btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
  opacity: 0;
}

.btn:active::before {
  width: 200px;
  height: 200px;
  opacity: 1;
  transition: 0s;
}

/* Responsive */
@media (max-width: 768px) {
  .btn--grande {
    padding: var(--espacio-3) var(--espacio-5);
    font-size: var(--cuerpo-2-size);
    min-height: 44px;
  }
  
  .btn--micro {
    min-height: 28px;
  }
}
</style>