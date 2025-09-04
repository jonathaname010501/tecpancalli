<script setup>
import { ref, watch } from 'vue';
import Boton from './Boton.vue';

const props = defineProps({
  options: Object,
  allowDuplicates: Boolean,
  modelValue: Array
});

const emit = defineEmits(['update:modelValue']);

const items = ref(props.modelValue?.length 
  ? [...props.modelValue].map(item => ({
      ...item,
      tieneFolioSUAC: item.tieneFolioSUAC ?? false,
      folioSUAC: item.folioSUAC ?? ''
    }))
  : [{ tipo: '', tieneFolioSUAC: false, folioSUAC: '' }]
);

// Validación del formato del folio SUAC
const isValidFolio = (folio) => {
  if (!folio) return false;
  const regex = /^SUAC-\d{1,16}$/;
  return regex.test(folio);
};

// Validación completa de items
const validateItems = (itemsToValidate) => {
  return itemsToValidate.filter(item => {
    // Si no hay tipo, no incluir
    if (!item.tipo) return false;
    
    // Si tiene folio activo, debe tener folio válido
    if (item.tieneFolioSUAC) {
      return item.folioSUAC && isValidFolio(item.folioSUAC);
    }
    
    // Si no tiene folio activo, es válido (puede ir sin descripción según tu regla)
    return true;
  }).map(item => ({
    tipo: item.tipo,
    descripcion: item.tieneFolioSUAC ? item.folioSUAC : '',
    tieneFolioSUAC: item.tieneFolioSUAC
  }));
};

watch(items, (newItems) => {
  const validItems = validateItems(newItems);
  emit('update:modelValue', validItems);
}, { deep: true });

// Exponer método de validación para el padre
defineExpose({
  hasErrors: () => {
    return items.value.some(item => {
      if (!item.tipo) return false; // No validar items sin tipo
      
      if (item.tieneFolioSUAC) {
        return !item.folioSUAC || !isValidFolio(item.folioSUAC);
      }
      return false;
    });
  },
  getItems: () => items.value
});
</script>

<template>
  <div class="repeater space-y-4">
    <div 
      v-for="(item, index) in items" 
      :key="index" 
      class="item p-4 border border-gris-40 rounded-[var(--border-radio-4)] bg-gris-10 space-y-3"
    >
      <select 
        v-model="item.tipo"
        class="w-full p-2 border border-gris-40 rounded-[var(--border-radio-4)] bg-blanco font-[var(--font-contenido)] text-gris-100 focus:ring-2 focus:ring-guinda-100 focus:border-transparent"
      >
        <option value="" disabled class="text-gris-60">Selecciona...</option>
        <option 
          v-for="(label, value) in options" 
          :key="value"
          :value="value"
          :disabled="!allowDuplicates && items.some(i => i.tipo === value && i !== item)"
          class="text-gris-100"
        >
          {{ label }}
        </option>
      </select>

      <!-- Toggle para folio SUAC con ID único -->
      <div class="flex items-center space-x-2">
        <input 
          type="checkbox" 
          v-model="item.tieneFolioSUAC" 
          :id="`folioSUAC-checkbox-${index}`"
          class="h-4 w-4 text-guinda-100 border-gris-40 rounded focus:ring-guinda-100"
        />
        <label :for="`folioSUAC-checkbox-${index}`" class="text-gris-100">¿Cuenta con folio SUAC?</label>
      </div>

      <!-- Input del folio SUAC (solo si el toggle está activo) -->
      <div v-if="item.tieneFolioSUAC" class="space-y-2">
        <input
          v-model="item.folioSUAC"
          placeholder="SUAC-1234567890123456"
          class="w-full p-2 border border-gris-40 rounded-[var(--border-radio-4)] bg-blanco font-[var(--font-contenido)] text-gris-100 focus:ring-2 focus:ring-guinda-100 focus:border-transparent"
          :class="{ 'border-rojo-100': item.folioSUAC && !isValidFolio(item.folioSUAC) }"
        />
        <p v-if="item.folioSUAC && !isValidFolio(item.folioSUAC)" class="text-rojo-100 text-sm">
          El formato debe ser: SUAC-<1 a 16 dígitos>
        </p>
      </div>
      
      <Boton 
        v-if="items.length > 1" 
        @click="items.splice(index, 1)"
        tipo="button"
        variante="peligro" 
        tamano="mediano"
        class="mt-2"
      >
        Eliminar
      </Boton>
    </div>
    
    <Boton 
      @click="items.push({ tipo: '', tieneFolioSUAC: false, folioSUAC: '' })"
      tipo="button"
      variante="exito" 
      tamano="mediano"
      :deshabilitado="!allowDuplicates && items.length >= Object.keys(options).length"
    >
      Agregar
    </Boton>
  </div>
</template>

<style>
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
</style>