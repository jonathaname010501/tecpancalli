<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import Boton from '@/components/Boton.vue'
import Modal from '@/components/Modal.vue'
import { useSembradoStore } from '@/stores/sembrado'

const sembradoStore = useSembradoStore()

// Estados reactivos
const tipoListado = ref('uba') // 'uba' o 'racimo'
const casaSeleccionada = ref('')
const personasSembradas = ref([])
const casas = ref([])
const loading = ref(false)
const showModal = ref(false)
const showErrorModal = ref(false)
const showSuccessModal = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const personaAEliminar = ref(null)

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
}

const aceptarError = () => {
  showErrorModal.value = false
  errorMessage.value = ''
}

const aceptarExito = () => {
  showSuccessModal.value = false
  successMessage.value = ''
}

// Función para imprimir a PDF
const imprimirPDF = () => {
  window.print()
}

// Cargar casas desde el catálogo local
const cargarCasas = () => {
  try {
    casas.value = sembradoStore.getCasas()
  } catch (error) {
    mostrarError('Error al cargar casas de gobierno')
  }
}

// Cargar personas sembradas
const cargarPersonasSembradas = async () => {
  try {
    loading.value = true
    let data
    
    if (tipoListado.value === 'uba') {
      data = await sembradoStore.getPersonasSembradasUBA()
    } else {
      data = await sembradoStore.getPersonasSembradasRacimo()
    }
    
    personasSembradas.value = data || []
  } catch (error) {
    console.error('Error al cargar personas sembradas:', error)
    mostrarError('Error al cargar personas sembradas')
  } finally {
    loading.value = false
  }
}

// Filtrar personas por casa seleccionada
const personasFiltradas = computed(() => {
  if (!casaSeleccionada.value) {
    return personasSembradas.value
  }
  
  return personasSembradas.value.filter(persona => 
    parseInt(persona.id_casa) === parseInt(casaSeleccionada.value)
  )
})

// Confirmar eliminación
const confirmarEliminar = (persona) => {
  personaAEliminar.value = persona
  showModal.value = true
}

// Eliminar persona
const eliminarPersona = async () => {
  try {
    showModal.value = false
    
    if (tipoListado.value === 'uba') {
      await sembradoStore.eliminarPersonaSembradaUBA(personaAEliminar.value.id_persona)
    } else {
      await sembradoStore.eliminarPersonaSembradaRacimo(personaAEliminar.value.id_persona)
    }
    
    mostrarExito('Persona eliminada correctamente')
    await cargarPersonasSembradas()
  } catch (error) {
    console.error('Error al eliminar persona:', error)
    mostrarError(error.message || 'Error al eliminar persona')
  } finally {
    personaAEliminar.value = null
  }
}

const cancelarEliminacion = () => {
  showModal.value = false
  personaAEliminar.value = null
}

const cerrarModal = () => {
  showModal.value = false
  personaAEliminar.value = null
}

// Editar persona (por ahora solo muestra alerta)
const editarPersona = (persona) => {
  alert(`Editar persona con ID: ${persona.id_persona}`)
  // Aquí puedes implementar la lógica de edición
}

// Watchers
watch(tipoListado, async () => {
  casaSeleccionada.value = ''
  await cargarPersonasSembradas()
})

watch(casaSeleccionada, async () => {
  // Recargar datos cuando cambia el filtro de casa
  await cargarPersonasSembradas()
})

// Inicialización
onMounted(() => {
  cargarCasas()
  cargarPersonasSembradas()
})
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 py-8">
      <div class="max-w-6xl mx-auto">
        <h1 class="text-2xl font-bold text-center text-guinda-100 mb-8">Listado de Servidores Sembrados</h1>

        <!-- Toggle y Filtros -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <!-- Toggle Tipo Listado -->
            <div class="space-y-2">
              <label class="block text-sm font-medium text-gray-700">Tipo de Listado:</label>
              <div class="flex space-x-2">
                <button
                  @click="tipoListado = 'racimo'"
                  :class="[
                    'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200',
                    tipoListado === 'racimo' 
                      ? 'bg-guinda-100 text-white shadow-md transform scale-105' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                  ]"
                >
                  Racimos
                </button>
                <button
                  @click="tipoListado = 'uba'"
                  :class="[
                    'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200',
                    tipoListado === 'uba' 
                      ? 'bg-guinda-100 text-white shadow-md transform scale-105' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                  ]"
                >
                  UBAs
                </button>
              </div>
            </div>

            <!-- Filtro por Casa -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Filtrar por Casa:</label>
              <select
                v-model="casaSeleccionada"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-guinda-100 focus:border-guinda-100"
              >
                <option value="">Todas las casas</option>
                <option
                  v-for="casa in casas"
                  :key="`casa-${casa.id}`"
                  :value="casa.id"
                >
                  {{ casa.nombre }}
                </option>
              </select>
            </div>
          </div>

          <!-- Indicador de tipo actual y botón de impresión -->
          <div class="flex flex-col sm:flex-row justify-between items-center gap-2 py-2 bg-dorado-100 rounded-md px-4">
            <span class="text-sm text-guinda-100">
              Mostrando personas sembradas en {{ tipoListado === 'uba' ? 'UBAs' : 'Racimos' }}
              <span v-if="casaSeleccionada">
                - {{ casas.find(c => c.id == casaSeleccionada)?.nombre || 'Casa seleccionada' }}
              </span>
            </span>
            <button
              @click="imprimirPDF"
              class="px-3 py-1 bg-guinda-100 text-white text-sm rounded-md hover:bg-guinda-200 transition-colors flex items-center"
            >
              <i class="fas fa-print mr-2"></i>
              Imprimir PDF
            </button>
          </div>
        </div>

        <!-- Tabla de Personas -->
        <div class="bg-white rounded-lg shadow-md overflow-hidden">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-guinda-100 text-white">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    ID {{ tipoListado === 'uba' ? 'UBA' : 'Racimo' }}
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Primer Apellido
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Segundo Apellido
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Nombre
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Tel. Personal
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Tel. Institucional
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-if="loading">
                  <td colspan="7" class="px-6 py-4 text-center">
                    <div class="flex justify-center items-center">
                      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-guinda-100"></div>
                      <span class="ml-2">Cargando...</span>
                    </div>
                  </td>
                </tr>
                <tr v-else-if="personasFiltradas.length === 0">
                  <td colspan="7" class="px-6 py-4 text-center text-gray-500">
                    No se encontraron personas sembradas
                  </td>
                </tr>
                <tr 
                  v-for="persona in personasFiltradas" 
                  :key="`persona-${persona.id_persona}-${persona.id_uba || persona.id_racimo}`"
                  class="hover:bg-gray-50 transition-colors"
                >
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ tipoListado === 'uba' ? persona.id_uba : persona.id_racimo }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ persona.primer_apellido }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ persona.segundo_apellido || '' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ persona.nombre_persona }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ persona.telefono_personal || '' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ persona.telefono_institucional || '' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div class="flex space-x-2">
                      <button
                        @click="editarPersona(persona)"
                        class="text-blue-600 hover:text-blue-900 p-2 rounded hover:bg-blue-50 transition-colors"
                        title="Editar"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button
                        @click="confirmarEliminar(persona)"
                        class="text-red-600 hover:text-red-900 p-2 rounded hover:bg-red-50 transition-colors"
                        title="Eliminar"
                      >
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>

    <Footer />

    <!-- Modal de Confirmación de Eliminación -->
    <Modal
      :mostrar="showModal"
      titulo="Confirmar Eliminación"
      :mensaje="`¿Estás seguro de que deseas eliminar a ${personaAEliminar?.nombre_persona || ''} ${personaAEliminar?.primer_apellido || ''}?`"
      tipo="confirmar"
      @confirmar="eliminarPersona"
      @cancelar="cancelarEliminacion"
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

<style scoped>
@media print {
  @page {
    size: letter portrait;
    margin: 0.5in;
  }
  
  body * {
    visibility: hidden;
  }
  
  main, main * {
    visibility: visible;
  }
  
  main {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
  }
  
  /* Ocultar elementos que no deben imprimirse */
  header, footer, .no-print, button, select {
    display: none !important;
  }
  
  /* Ajustar estilos para impresión */
  .bg-white {
    background-color: white !important;
  }
  
  .shadow-md {
    box-shadow: none !important;
  }
  
  table {
    font-size: 12px;
  }
  
  th, td {
    padding: 4px 8px !important;
  }
}
</style>