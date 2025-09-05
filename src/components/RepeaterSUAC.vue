<script setup>
import { ref, watch } from 'vue';
import Boton from './Boton.vue';

const props = defineProps({
  options: {
    type: Object,
    default: () => ({})
  },
  allowDuplicates: {
    type: Boolean,
    default: false
  },
  modelValue: {
    type: Array,
    default: () => []
  },
  maxItems: {
    type: Number,
    default: Infinity
  },
  disabled: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'item-added', 'item-removed']);

const items = ref(props.modelValue?.length 
  ? [...props.modelValue].map(item => ({
      ...item,
      id: item.id || generateId(),
      tieneFolioSUAC: item.tieneFolioSUAC ?? false,
      folioSUAC: item.folioSUAC ?? ''
    }))
  : [{ 
      id: generateId(),
      tipo: '', 
      tieneFolioSUAC: false, 
      folioSUAC: '' 
    }]
);

// Generador de IDs únicos
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Validación del formato del folio SUAC
const isValidFolio = (folio) => {
  if (!folio) return false;
  const regex = /^SUAC-\d{1,16}$/;
  return regex.test(folio);
};

// Validación completa de items
const validateItems = (itemsToValidate) => {
  return itemsToValidate
    .filter(item => {
      // Si no hay tipo, no incluir
      if (!item.tipo) return false;
      
      // Si tiene folio activo, debe tener folio válido
      if (item.tieneFolioSUAC) {
        return item.folioSUAC && isValidFolio(item.folioSUAC);
      }
      
      // Si no tiene folio activo, es válido
      return true;
    })
    .map(item => ({
      id: item.id,
      tipo: item.tipo,
      descripcion: item.tieneFolioSUAC ? item.folioSUAC : '',
      tieneFolioSUAC: item.tieneFolioSUAC
    }));
};

watch(items, (newItems) => {
  const validItems = validateItems(newItems);
  emit('update:modelValue', validItems);
}, { deep: true });

// Agregar nuevo item
const addItem = () => {
  if (props.disabled || items.value.length >= props.maxItems) return;
  
  const newItem = {
    id: generateId(),
    tipo: '',
    tieneFolioSUAC: false,
    folioSUAC: ''
  };
  
  items.value.push(newItem);
  emit('item-added', newItem);
};

// Eliminar item
const removeItem = (index) => {
  if (props.disabled) return;
  
  const removedItem = items.value[index];
  items.value.splice(index, 1);
  emit('item-removed', removedItem);
};

// Mover item (opcional)
const moveItem = (fromIndex, toIndex) => {
  if (props.disabled || toIndex < 0 || toIndex >= items.value.length) return;
  
  const item = items.value[fromIndex];
  items.value.splice(fromIndex, 1);
  items.value.splice(toIndex, 0, item);
};

// Exponer método de validación para el padre
defineExpose({
  hasErrors: () => {
    return items.value.some(item => {
      if (!item.tipo) return false;
      
      if (item.tieneFolioSUAC) {
        return !item.folioSUAC || !isValidFolio(item.folioSUAC);
      }
      return false;
    });
  },
  getItems: () => items.value,
  clear: () => {
    items.value = [{ 
      id: generateId(),
      tipo: '', 
      tieneFolioSUAC: false, 
      folioSUAC: '' 
    }];
  },
  validate: () => {
    // Forzar validación y emitir resultado
    const validItems = validateItems(items.value);
    emit('update:modelValue', validItems);
    return !hasErrors();
  }
});
</script>

<template>
  <div class="repeater space-y-4">
    <transition-group name="item" tag="div" class="space-y-4">
      <div 
        v-for="(item, index) in items" 
        :key="item.id" 
        class="item group p-5 border border-gris-40 rounded-[var(--border-radius-md)] bg-gris-10 space-y-4 transition-all duration-200 hover:border-guinda-100 hover:shadow-sm"
      >
        <!-- Header del item con drag handle (opcional) -->
        <div class="flex items-center justify-between">
          <span class="text-gris-80 text-sm font-medium">
            Elemento #{{ index + 1 }}
          </span>
          <div class="flex items-center space-x-2">
            <!-- Botón de mover (opcional) -->
            <button
              v-if="items.length > 1"
              type="button"
              @click="moveItem(index, index - 1)"
              :disabled="index === 0 || disabled"
              class="p-1 text-gris-60 hover:text-gris-100 disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Mover arriba"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
              </svg>
            </button>
            <button
              v-if="items.length > 1"
              type="button"
              @click="moveItem(index, index + 1)"
              :disabled="index === items.length - 1 || disabled"
              class="p-1 text-gris-60 hover:text-gris-100 disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Mover abajo"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Select de tipo -->
        <div class="space-y-2">
          <label :for="`tipo-select-${item.id}`" class="block text-sm font-medium text-gris-100">
            Tipo de elemento
          </label>
          <select 
            v-model="item.tipo"
            :id="`tipo-select-${item.id}`"
            :disabled="disabled"
            class="w-full p-3 border border-gris-40 rounded-[var(--border-radius-md)] bg-blanco font-[var(--font-contenido)] text-gris-100 focus:ring-2 focus:ring-guinda-100 focus:border-transparent transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="" disabled class="text-gris-60">Selecciona una opción...</option>
            <option 
              v-for="(label, value) in options" 
              :key="value"
              :value="value"
              :disabled="!allowDuplicates && items.some(i => i.tipo === value && i !== item)"
              class="text-gris-100 py-1"
            >
              {{ label }}
              <span v-if="!allowDuplicates && items.some(i => i.tipo === value && i !== item)" class="text-gris-60">
                (ya seleccionado)
              </span>
            </option>
          </select>
        </div>

        <!-- Toggle Sí/No para folio SUAC -->
        <div class="space-y-3">
          <label class="block text-sm font-medium text-gris-100">
            ¿Cuenta con folio SUAC?
          </label>
          
          <div class="flex flex-col sm:flex-row gap-2">
            <!-- Botón Sí -->
            <button
              type="button"
              @click="item.tieneFolioSUAC = true"
              :disabled="disabled"
              :class="[
                'flex-1 py-3 px-4 rounded-[var(--border-radius-md)] border-2 font-medium transition-all duration-200 text-center',
                {
                  'bg-guinda-100 border-guinda-100 text-blanco shadow-md': item.tieneFolioSUAC,
                  'bg-blanco border-gris-40 text-gris-100 hover:border-guinda-100 hover:bg-gris-20': !item.tieneFolioSUAC,
                  'opacity-50 cursor-not-allowed': disabled
                }
              ]"
            >
              <div class="flex items-center justify-center space-x-2">
                <transition name="check" mode="out-in">
                  <svg 
                    v-if="item.tieneFolioSUAC" 
                    key="checked"
                    xmlns="http://www.w3.org/2000/svg" 
                    class="h-5 w-5" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                  <svg 
                    v-else 
                    key="unchecked"
                    xmlns="http://www.w3.org/2000/svg" 
                    class="h-5 w-5 opacity-30" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </transition>
                <span>Sí</span>
              </div>
            </button>

            <!-- Botón No -->
            <button
              type="button"
              @click="item.tieneFolioSUAC = false"
              :disabled="disabled"
              :class="[
                'flex-1 py-3 px-4 rounded-[var(--border-radius-md)] border-2 font-medium transition-all duration-200 text-center',
                {
                  'bg-gris-100 border-gris-100 text-blanco shadow-md': !item.tieneFolioSUAC,
                  'bg-blanco border-gris-40 text-gris-100 hover:border-gris-60 hover:bg-gris-20': item.tieneFolioSUAC,
                  'opacity-50 cursor-not-allowed': disabled
                }
              ]"
            >
              <div class="flex items-center justify-center space-x-2">
                <transition name="check" mode="out-in">
                  <svg 
                    v-if="!item.tieneFolioSUAC" 
                    key="checked"
                    xmlns="http://www.w3.org/2000/svg" 
                    class="h-5 w-5" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                  <svg 
                    v-else 
                    key="unchecked"
                    xmlns="http://www.w3.org/2000/svg" 
                    class="h-5 w-5 opacity-30" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </transition>
                <span>No</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Input del folio SUAC -->
        <transition name="fade">
          <div v-if="item.tieneFolioSUAC" class="space-y-2">
            <label :for="`folioSUAC-input-${item.id}`" class="block text-sm font-medium text-gris-100">
              Número de folio SUAC
            </label>
            <input
              v-model="item.folioSUAC"
              :id="`folioSUAC-input-${item.id}`"
              placeholder="SUAC-1234567890123456"
              :disabled="disabled"
              class="w-full p-3 border border-gris-40 rounded-[var(--border-radius-md)] bg-blanco font-[var(--font-contenido)] text-gris-100 focus:ring-2 focus:ring-guinda-100 focus:border-transparent transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              :class="{ 
                'border-rojo-100 focus:ring-rojo-100': item.folioSUAC && !isValidFolio(item.folioSUAC),
                'border-verde-100 focus:ring-verde-100': item.folioSUAC && isValidFolio(item.folioSUAC)
              }"
            />
            <div class="flex items-center space-x-2">
              <transition name="fade">
                <svg v-if="item.folioSUAC && isValidFolio(item.folioSUAC)" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-verde-100" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
              </transition>
              <p v-if="item.folioSUAC && !isValidFolio(item.folioSUAC)" class="text-rojo-100 text-sm">
                <span class="font-medium">Formato inválido:</span> Debe ser SUAC- seguido de 1 a 16 dígitos
              </p>
              <p v-else-if="item.folioSUAC && isValidFolio(item.folioSUAC)" class="text-verde-100 text-sm">
                <span class="font-medium">Formato válido</span>
              </p>
            </div>
          </div>
        </transition>
        
        <!-- Botón de eliminar -->
        <div class="pt-2">
          <Boton 
            v-if="items.length > 1" 
            @click="removeItem(index)"
            tipo="button"
            variante="peligro" 
            tamano="pequeno"
            :deshabilitado="disabled"
            class="w-full sm:w-auto"
          >
            <template #default>
              <div class="flex items-center justify-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Eliminar elemento</span>
              </div>
            </template>
          </Boton>
        </div>
      </div>
    </transition-group>
    
    <!-- Botón de agregar -->
    <div class="pt-2">
      <Boton 
        @click="addItem"
        tipo="button"
        variante="exito" 
        tamano="mediano"
        :deshabilitado="disabled || (!allowDuplicates && items.length >= Object.keys(options).length) || items.length >= maxItems"
        class="w-full sm:w-auto"
        bloque
      >
        <template #default>
          <div class="flex items-center justify-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span>Agregar nuevo elemento</span>
          </div>
        </template>
      </Boton>
    </div>

    <!-- Información de límites -->
    <div v-if="maxItems !== Infinity" class="text-center text-gris-80 text-sm">
      {{ items.length }} de {{ maxItems }} elementos permitidos
    </div>
  </div>
</template>

<style scoped>
.repeater {
  font-family: var(--font-contenido);
}

select, input, .item {
  transition: all 0.2s ease;
}

select option:disabled {
  color: var(--color-gris-60);
  background-color: var(--color-gris-20);
}

.item:hover {
  background-color: var(--color-gris-20);
}

/* Animaciones */
.item-enter-active,
.item-leave-active {
  transition: all 0.3s ease;
}

.item-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.item-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Animaciones para el check */
.check-enter-active {
  animation: check-in 0.2s ease-out;
}

.check-leave-active {
  animation: check-out 0.15s ease-in;
}

@keyframes check-in {
  0% {
    transform: scale(0.8);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes check-out {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(0.8);
    opacity: 0;
  }
}

/* Focus visible mejorado */
select:focus-visible,
input:focus-visible {
  outline: 2px solid var(--color-guinda-100);
  outline-offset: 2px;
}

/* Responsive para botones Sí/No */
@media (max-width: 640px) {
  .flex-col.sm\:flex-row {
    flex-direction: column;
  }
  
  .flex-1 {
    width: 100%;
  }
}
</style>