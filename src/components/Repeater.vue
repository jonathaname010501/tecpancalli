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
      id: item.id || generateId()
    }))
  : [{ 
      id: generateId(),
      tipo: '', 
      descripcion: '' 
    }]
);

// Generador de IDs únicos
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Validación completa de items
const validateItems = (itemsToValidate) => {
  return itemsToValidate.filter(item => {
    // Debe tener tipo y descripción
    return item.tipo && item.descripcion && item.descripcion.trim() !== '';
  }).map(item => ({
    id: item.id,
    tipo: item.tipo,
    descripcion: item.descripcion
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
    descripcion: ''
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

// Exponer método de validación para el padre
defineExpose({
  hasErrors: () => {
    return items.value.some(item => {
      if (!item.tipo) return false; // No validar items sin tipo
      return !item.descripcion || item.descripcion.trim() === '';
    });
  },
  getItems: () => items.value,
  clear: () => {
    items.value = [{ 
      id: generateId(),
      tipo: '', 
      descripcion: '' 
    }];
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
        <!-- Header del item -->
        <div class="flex items-center justify-between">
          <span class="text-gris-80 text-sm font-medium">
            Elemento #{{ index + 1 }}
          </span>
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

        <!-- Textarea de descripción -->
        <div class="space-y-2">
          <label :for="`descripcion-textarea-${item.id}`" class="block text-sm font-medium text-gris-100">
            Descripción
          </label>
          <textarea 
            v-model="item.descripcion" 
            :id="`descripcion-textarea-${item.id}`"
            placeholder="Ingresa la descripción del elemento..."
            :disabled="disabled"
            rows="4"
            class="w-full p-3 border border-gris-40 rounded-[var(--border-radius-md)] bg-blanco font-[var(--font-contenido)] text-gris-100 focus:ring-2 focus:ring-guinda-100 focus:border-transparent transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed resize-y min-h-[100px]"
          ></textarea>
          <div class="flex justify-between items-center">
            <span v-if="item.descripcion" class="text-sm text-gris-80">
              {{ item.descripcion.length }} caracteres
            </span>
            <span v-if="!item.descripcion && item.tipo" class="text-sm text-rojo-100">
              La descripción es requerida
            </span>
          </div>
        </div>
        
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

select, textarea, .item {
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

/* Focus visible mejorado */
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--color-guinda-100);
  outline-offset: 2px;
}

/* Responsive */
@media (max-width: 640px) {
  .item {
    padding: 1rem;
  }
}
</style>