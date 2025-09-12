<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import Boton from '@/components/Boton.vue'
import Modal from '@/components/Modal.vue'
import { useSembradoStore } from '@/stores/sembrado'

const router = useRouter()
const sembradoStore = useSembradoStore()

// Referencias reactivas
const showModal = ref(false)
const showErrorModal = ref(false)
const showSuccessModal = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Formulario reactivo
const form = ref({
  casa: '',
  coordinacion: '',
  racimo: '',
  uba: '',
  persona: ''
})

// Estados de carga
const loading = ref({
  casas: true,
  coordinaciones: false,
  racimos: false,
  ubas: false,
  personas: false
})

// Listas de opciones
const casas = ref([])
const coordinaciones = ref([])
const racimos = ref([])
const ubas = ref([])
const personas = ref([])

// Estados de dropdowns
const dropdownStates = ref({
  coordinacion: false,
  racimo: false,
  uba: false,
  persona: false
})

// Mapeo de casas a alcaldías (basado en tu JSON)
const getAlcaldiaIdFromCasa = (id_casa) => {
  // Mapear id_casa a id_alcaldia
  // AOB (1) -> Alvaro Obregon (1)
  // AZC (2) -> Azcapotzalco (2)
  // etc.
  // Por ahora devolvemos el mismo ID, ajusta según tu mapeo real
  return id_casa;
}

// Fetch inicial de casas (usando catálogo local)
const fetchCasas = () => {
  try {
    loading.value.casas = true
    casas.value = sembradoStore.getCasas()
  } catch (error) {
    mostrarError('Error al cargar casas de gobierno')
  } finally {
    loading.value.casas = false
  }
}

// Watchers para cascading selects
watch(() => form.value.casa, async (newVal) => {
  form.value.coordinacion = ''
  form.value.racimo = ''
  form.value.uba = ''
  form.value.persona = ''
  
  dropdownStates.value.coordinacion = !!newVal
  dropdownStates.value.racimo = false
  dropdownStates.value.uba = false
  dropdownStates.value.persona = false
  
  coordinaciones.value = []
  racimos.value = []
  ubas.value = []
  personas.value = []
  
  if (newVal) {
    try {
      loading.value.coordinaciones = true
      coordinaciones.value = await sembradoStore.getCoordinacionesUBA(newVal)
    } catch (error) {
      mostrarError('Error al cargar coordinaciones')
    } finally {
      loading.value.coordinaciones = false
    }
  }
})

watch(() => form.value.coordinacion, async (newVal) => {
  form.value.racimo = ''
  form.value.uba = ''
  form.value.persona = ''
  
  dropdownStates.value.racimo = !!newVal
  dropdownStates.value.uba = false
  dropdownStates.value.persona = false
  
  racimos.value = []
  ubas.value = []
  personas.value = []
  
  if (newVal) {
    try {
      loading.value.racimos = true
      racimos.value = await sembradoStore.getRacimosUBA(newVal)
    } catch (error) {
      mostrarError('Error al cargar racimos')
    } finally {
      loading.value.racimos = false
    }
  }
})

watch(() => form.value.racimo, async (newVal) => {
  form.value.uba = ''
  form.value.persona = ''
  
  dropdownStates.value.uba = !!newVal
  dropdownStates.value.persona = !!newVal
  
  ubas.value = []
  personas.value = []
  
  if (newVal && form.value.casa) {
    try {
      loading.value.ubas = true
      ubas.value = await sembradoStore.getUBAs(newVal)
      // Cargar personas disponibles con id_alcaldia
      loading.value.personas = true
      const id_alcaldia = getAlcaldiaIdFromCasa(form.value.casa)
      personas.value = await sembradoStore.getPersonasDisponiblesUBA(id_alcaldia)
    } catch (error) {
      mostrarError('Error al cargar datos dependientes')
    } finally {
      loading.value.ubas = false
      loading.value.personas = false
    }
  }
})

// Funciones de modal
const mostrarError = (mensaje) => {
  errorMessage.value = mensaje
  showErrorModal.value = true
}

const mostrarExito = (mensaje) => {
  successMessage.value = mensaje
  showSuccessModal.value = true
}

const cerrarErrorModal = () => {
  showErrorModal.value = false
  errorMessage.value = ''
}

const cerrarSuccessModal = () => {
  showSuccessModal.value = false
  successMessage.value = ''
  // NO REDIRIGIR - mantenerse en la misma página
}

const aceptarError = () => {
  showErrorModal.value = false
  errorMessage.value = ''
}

const aceptarExito = () => {
  showSuccessModal.value = false
  successMessage.value = ''
  // NO REDIRIGIR - mantenerse en la misma página
}

// Funciones de confirmación
const mostrarConfirmacion = () => {
  if (!form.value.casa) {
    mostrarError('Por favor selecciona una casa de gobierno')
    return
  }
  if (!form.value.coordinacion) {
    mostrarError('Por favor selecciona una coordinación')
    return
  }
  if (!form.value.racimo) {
    mostrarError('Por favor selecciona un racimo')
    return
  }
  if (!form.value.uba) {
    mostrarError('Por favor selecciona una UBA')
    return
  }
  if (!form.value.persona) {
    mostrarError('Por favor selecciona una persona')
    return
  }
  
  showModal.value = true
}

const confirmarSembrado = async () => {
  try {
    showModal.value = false
    await sembradoStore.sembrarPersonaUBA({
      id_uba: form.value.uba,
      id_persona: form.value.persona
    })
    
    // Mostrar mensaje de éxito
    mostrarExito('✅ Persona sembrada exitosamente')
    
    // Limpiar solo el select de UBA y persona
    form.value.uba = ''
    form.value.persona = ''
    
    // Recargar UBAs disponibles
    if (form.value.racimo) {
      try {
        loading.value.ubas = true
        const ubasActualizadas = await sembradoStore.getUBAs(form.value.racimo)
        ubas.value = ubasActualizadas
        
        // Si la UBA actual ya no está disponible, limpiarla
        const ubaActualSigueExistiendo = ubasActualizadas.some(u => u.id == form.value.uba)
        if (!ubaActualSigueExistiendo) {
          form.value.uba = ''
          form.value.persona = ''
          personas.value = []
          dropdownStates.value.persona = false
        }
      } catch (error) {
        console.error('Error al recargar UBAs:', error)
      } finally {
        loading.value.ubas = false
      }
    }
    
    // Recargar personas disponibles
    if (form.value.casa) {
      try {
        loading.value.personas = true
        const id_alcaldia = getAlcaldiaIdFromCasa(form.value.casa)
        personas.value = await sembradoStore.getPersonasDisponiblesUBA(id_alcaldia)
      } catch (error) {
        console.error('Error al recargar personas:', error)
      } finally {
        loading.value.personas = false
      }
    }
    
  } catch (error) {
    console.error('Error al sembrar:', error)
    mostrarError(error.message || 'Error al sembrar la persona')
  }
}

const cancelarSembrado = () => {
  showModal.value = false
}

const cerrarModal = () => {
  showModal.value = false
}

// Inicialización
onMounted(() => {
  fetchCasas()
})
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 py-8">
      <div class="max-w-2xl mx-auto">
        <h1 class="text-2xl font-bold text-center text-cobre mb-8">Sembrado de Persona en UBA</h1>

        <div class="bg-white rounded-lg shadow-md p-6 space-y-6">
          <!-- Dropdown de Casa -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Casa de Gobierno</label>
            <select
              v-model="form.casa"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-guinda-100 focus:border-guinda-100"
              :disabled="loading.casas"
            >
              <option value="" disabled>
                {{ loading.casas ? 'Cargando casas...' : 'Selecciona una casa de gobierno' }}
              </option>
              <option
                v-for="casa in casas"
                :key="casa.id"
                :value="casa.id"
              >
                {{ casa.nombre }}
              </option>
            </select>
          </div>

          <!-- Dropdown de Coordinación -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Coordinación Territorial</label>
            <select
              v-model="form.coordinacion"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-guinda-100 focus:border-guinda-100"
              :disabled="!dropdownStates.coordinacion || loading.coordinaciones"
            >
              <option value="" disabled>
                {{ loading.coordinaciones ? 'Cargando coordinaciones...' : 
                   dropdownStates.coordinacion ? 'Selecciona una coordinación' : 
                   'Seleccionar Casa primero' }}
              </option>
              <option
                v-for="coordinacion in coordinaciones"
                :key="coordinacion.id"
                :value="coordinacion.id"
              >
                {{ coordinacion.nombre }}
              </option>
            </select>
          </div>

          <!-- Dropdown de Racimo -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Racimo</label>
            <select
              v-model="form.racimo"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-guinda-100 focus:border-guinda-100"
              :disabled="!dropdownStates.racimo || loading.racimos"
            >
              <option value="" disabled>
                {{ loading.racimos ? 'Cargando racimos...' : 
                   dropdownStates.racimo ? 'Selecciona un racimo' : 
                   'Seleccionar Coordinación primero' }}
              </option>
              <option
                v-for="racimo in racimos"
                :key="racimo.id"
                :value="racimo.id"
              >
                {{ racimo.nombre }}
              </option>
            </select>
          </div>

          <!-- Dropdown de UBA -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">UBA</label>
            <select
              v-model="form.uba"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-guinda-100 focus:border-guinda-100"
              :disabled="!dropdownStates.uba || loading.ubas"
            >
              <option value="" disabled>
                {{ loading.ubas ? 'Cargando UBAs...' : 
                   dropdownStates.uba ? 'Selecciona una UBA' : 
                   'Seleccionar Racimo primero' }}
              </option>
              <option
                v-for="uba in ubas"
                :key="uba.id"
                :value="uba.id"
              >
                {{ uba.nombre }}
              </option>
            </select>
          </div>

          <!-- Sección de Personas -->
          <div class="border-t pt-6">
            <h2 class="text-xl font-semibold text-cobre text-center mb-6">Personas para sembrar</h2>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Lista de Servidores disponibles:</label>
              <select
                v-model="form.persona"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-guinda-100 focus:border-guinda-100"
                :disabled="!dropdownStates.persona || loading.personas"
                required
              >
                <option value="" disabled>
                  {{ loading.personas ? 'Cargando personas...' : 
                     dropdownStates.persona ? 'Selecciona una persona' : 
                     'Seleccionar Racimo primero' }}
                </option>
                <option
                  v-for="persona in personas"
                  :key="persona.id"
                  :value="persona.id"
                >
                  {{ persona.nombre }} {{ persona.apellido_paterno }} {{ persona.apellido_materno }}
                </option>
              </select>
            </div>
          </div>

          <!-- Botón de Guardar -->
          <div class="pt-4">
            <Boton
              variante="primario"
              tamano="grande"
              @click="mostrarConfirmacion"
              :loading="sembradoStore.loading"
              class="w-full"
            >
              <i class="fas fa-seedling mr-2"></i>
              Sembrar
            </Boton>
          </div>
        </div>
      </div>
    </main>

    <Footer />

    <!-- Modal de Confirmación -->
    <Modal
      :mostrar="showModal"
      titulo="Confirmar Sembrado"
      mensaje="¿Estás seguro de que deseas sembrar esta persona en la UBA seleccionada?"
      tipo="confirmar"
      :cargando="sembradoStore.loading"
      @confirmar="confirmarSembrado"
      @cancelar="cancelarSembrado"
      @cerrar="cerrarModal"
    />

    <!-- Modal de Error -->
    <Modal
      :mostrar="showErrorModal"
      titulo="Error"
      :mensaje="errorMessage"
      tipo="alerta"
      @confirmar="aceptarError"
      @cerrar="cerrarErrorModal"
    />

    <!-- Modal de Éxito -->
    <Modal
      :mostrar="showSuccessModal"
      titulo="¡Éxito!"
      :mensaje="successMessage"
      tipo="informacion"
      @confirmar="aceptarExito"
      @cerrar="cerrarSuccessModal"
    />
  </div>
</template>