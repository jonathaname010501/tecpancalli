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

          <!-- Controles de ordenamiento -->
          <div class="flex flex-wrap gap-2 items-center mb-4 pt-2 border-t border-gray-200">
            <span class="text-sm font-medium text-gray-700">Ordenar por:</span>
            <div class="flex flex-wrap gap-1">
              <Boton
                @click="cambiarOrden('id')"
                variante="terciario"
                tamano="pequeno"
                class="flex items-center gap-1 text-xs"
              >
                {{ tipoListado === 'uba' ? 'ID UBA' : 'ID Racimo' }}
                <span v-if="orden.columna === 'id'">
                  {{ orden.direccion === 'asc' ? '↑' : '↓' }}
                </span>
              </Boton>
              <Boton
                @click="cambiarOrden('nombre')"
                variante="terciario"
                tamano="pequeno"
                class="flex items-center gap-1 text-xs"
              >
                Nombre
                <span v-if="orden.columna === 'nombre'">
                  {{ orden.direccion === 'asc' ? '↑' : '↓' }}
                </span>
              </Boton>
              <Boton
                @click="cambiarOrden('apellido')"
                variante="terciario"
                tamano="pequeno"
                class="flex items-center gap-1 text-xs"
              >
                Apellido
                <span v-if="orden.columna === 'apellido'">
                  {{ orden.direccion === 'asc' ? '↑' : '↓' }}
                </span>
              </Boton>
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
              <span class="mr-2">🖨️</span>
              Imprimir PDF
            </button>
          </div>
        </div>

        <!-- Tabla de Personas - CON FILAS ALTERNAS Y ORDENAMIENTO -->
        <div class="bg-white rounded-lg shadow-md overflow-hidden">
          <!-- Versión desktop -->
          <div class="hidden md:block overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-guinda-100 text-white">
                <tr>
                  <th scope="col" class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider w-20">
                    ID {{ tipoListado === 'uba' ? 'UBA' : 'Racimo' }}
                  </th>
                  <th scope="col" class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider w-32">
                    Primer Apellido
                  </th>
                  <th scope="col" class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider w-32">
                    Segundo Apellido
                  </th>
                  <th scope="col" class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Nombre
                  </th>
                  <th scope="col" class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider w-32">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-if="loading">
                  <td colspan="5" class="px-6 py-4 text-center">
                    <div class="flex justify-center items-center">
                      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-guinda-100"></div>
                      <span class="ml-2">Cargando...</span>
                    </div>
                  </td>
                </tr>
                <tr v-else-if="personasFiltradasYOrdenadas.length === 0">
                  <td colspan="5" class="px-6 py-4 text-center text-gray-500">
                    No se encontraron personas sembradas
                  </td>
                </tr>
                <template v-else>
                  <tr 
                    v-for="(persona, index) in personasFiltradasYOrdenadas" 
                    :key="`persona-${persona.id_persona}-${persona.id_uba || persona.id_racimo}`"
                    :class="[
                      'hover:bg-gray-50 transition-colors',
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    ]"
                  >
                    <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {{ tipoListado === 'uba' ? persona.id_uba : persona.id_racimo }}
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {{ persona.primer_apellido }}
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {{ persona.segundo_apellido || '' }}
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">
                      {{ persona.nombre_persona }}
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap text-sm">
                      <div class="flex space-x-1">
                        <Boton
                          @click="abrirModalEdicion(persona)"
                          variante="terciario"
                          tamano="pequeno"
                          class="px-2 py-1 text-xs"
                          title="Editar"
                        >
                          ✏️
                        </Boton>
                        <Boton
                          @click="confirmarEliminar(persona)"
                          variante="peligro"
                          tamano="pequeno"
                          class="px-2 py-1 text-xs"
                          title="Eliminar"
                        >
                          🗑️
                        </Boton>
                      </div>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>

          <!-- Versión móvil - diseño en cards -->
          <div class="md:hidden">
            <div v-if="loading" class="p-8 text-center">
              <div class="flex justify-center items-center">
                <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-guinda-100"></div>
                <span class="ml-2">Cargando...</span>
              </div>
            </div>
            
            <div v-else-if="personasFiltradasYOrdenadas.length === 0" class="p-8 text-center text-gray-500">
              No se encontraron personas sembradas
            </div>

            <div v-else class="space-y-3 p-4">
              <div
                v-for="(persona, index) in personasFiltradasYOrdenadas"
                :key="`mobile-${persona.id_persona}-${persona.id_uba || persona.id_racimo}`"
                :class="[
                  'rounded-lg p-4 border border-gray-200',
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                ]"
              >
                <div class="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <span class="font-medium text-gray-600">ID:</span>
                    <span class="ml-1">{{ tipoListado === 'uba' ? persona.id_uba : persona.id_racimo }}</span>
                  </div>
                  <div>
                    <span class="font-medium text-gray-600">Nombre:</span>
                    <span class="ml-1 truncate">{{ persona.nombre_persona }}</span>
                  </div>
                  <div class="col-span-2">
                    <span class="font-medium text-gray-600">Apellido:</span>
                    <span class="ml-1">{{ persona.primer_apellido }} {{ persona.segundo_apellido || '' }}</span>
                  </div>
                </div>
                
                <div class="flex gap-2 pt-2 border-t border-gray-200">
                  <Boton
                    @click="abrirModalEdicion(persona)"
                    variante="terciario"
                    tamano="pequeno"
                    class="flex-1 text-xs"
                  >
                    ✏️ Editar
                  </Boton>
                  <Boton
                    @click="confirmarEliminar(persona)"
                    variante="peligro"
                    tamano="pequeno"
                    class="flex-1 text-xs"
                  >
                    🗑️ Eliminar
                  </Boton>
                </div>
              </div>
            </div>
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

    <!-- Modal de Edición - TOGGLE SIMPLIFICADO -->
    <div
      v-if="showModalEdicion"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h3 class="text-lg font-semibold mb-4">Editar Persona Sembrada</h3>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Persona Actual:
            </label>
            <div class="p-3 bg-gray-50 rounded text-sm">
              <p class="font-medium">{{ personaAEditar?.nombre_persona }}</p>
              <p>{{ personaAEditar?.primer_apellido }} {{ personaAEditar?.segundo_apellido || '' }}</p>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              {{ tipoListado === 'uba' ? 'ID UBA' : 'ID Racimo' }} Actual:
            </label>
            <div class="p-3 bg-gray-50 rounded text-sm font-medium">
              {{ tipoListado === 'uba' ? personaAEditar?.id_uba : personaAEditar?.id_racimo }}
            </div>
          </div>

          <!-- Toggle simplificado -->
          <div class="space-y-3">
            <label class="block text-sm font-medium text-gray-700">
              ¿Qué deseas cambiar?
            </label>
            
            <div class="flex bg-gray-100 rounded-lg p-1">
              <button
                @click="tipoCambio = 'persona'"
                :class="[
                  'flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all',
                  tipoCambio === 'persona' 
                    ? 'bg-white text-guinda-100 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                ]"
              >
                Cambiar Persona
              </button>
              <button
                @click="tipoCambio = 'uba'"
                :class="[
                  'flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all',
                  tipoCambio === 'uba' 
                    ? 'bg-white text-guinda-100 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                ]"
                :disabled="tipoListado !== 'uba'"
              >
                Cambiar {{ tipoListado === 'uba' ? 'UBA' : 'Racimo' }}
              </button>
            </div>
            
            <p v-if="tipoListado !== 'uba' && tipoCambio === 'uba'" class="text-xs text-gray-500">
              * Solo disponible para UBA
            </p>
          </div>

          <!-- Selector de persona -->
          <div v-if="tipoCambio === 'persona'">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Seleccionar nueva persona:
            </label>
            <select
              v-model="nuevaPersonaId"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
            >
              <option value="">Seleccionar persona...</option>
              <option
                v-for="persona in personasDisponibles"
                :key="`persona-${persona.id_persona}`"
                :value="persona.id_persona"
              >
                {{ persona.nombre_persona }} {{ persona.primer_apellido }} {{ persona.segundo_apellido || '' }}
              </option>
            </select>
          </div>

          <!-- Selector de UBA/Racimo -->
          <div v-if="tipoCambio === 'uba' && tipoListado === 'uba'">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Seleccionar nueva UBA:
            </label>
            <select
              v-model="nuevaUbaId"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
            >
              <option value="">Seleccionar UBA...</option>
              <option
                v-for="uba in ubasDisponibles"
                :key="`uba-${uba.id_uba}`"
                :value="uba.id_uba"
              >
                UBA {{ uba.id_uba }} - {{ uba.nombre_persona }} {{ uba.primer_apellido }}
              </option>
            </select>
          </div>

          <!-- Selector de Racimo (cuando se cambia de racimo) -->
          <div v-if="tipoCambio === 'uba' && tipoListado === 'racimo'">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Seleccionar nuevo Racimo:
            </label>
            <select
              v-model="nuevoRacimoId"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
            >
              <option value="">Seleccionar Racimo...</option>
              <option
                v-for="racimo in racimosDisponibles"
                :key="`racimo-${racimo.id_racimo}`"
                :value="racimo.id_racimo"
              >
                Racimo {{ racimo.id_racimo }} - {{ racimo.nombre_persona }} {{ racimo.primer_apellido }}
              </option>
            </select>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row justify-end gap-2 mt-6">
          <Boton
            @click="cerrarModalEdicion"
            variante="terciario"
            tamano="pequeno"
            class="w-full sm:w-auto"
          >
            Cancelar
          </Boton>
          <Boton
            @click="guardarCambios"
            variante="primario"
            tamano="pequeno"
            class="w-full sm:w-auto"
            :disabled="!puedeGuardar"
          >
            Guardar Cambios
          </Boton>
        </div>
      </div>
    </div>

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
const showModalEdicion = ref(false)
const showErrorModal = ref(false)
const showSuccessModal = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const personaAEliminar = ref(null)
const personaAEditar = ref(null)

// Estados para ordenamiento
const orden = ref({
  columna: 'id', // 'id', 'nombre', 'apellido'
  direccion: 'asc' // 'asc' o 'desc'
})

// Estados para el modal de edición
const tipoCambio = ref('persona') // 'persona' o 'uba'
const nuevaPersonaId = ref('')
const nuevaUbaId = ref('')
const nuevoRacimoId = ref('')

// Datos para selects
const personasDisponibles = ref([])
const ubasDisponibles = ref([])
const racimosDisponibles = ref([])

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
    // Limpiar datos anteriores para evitar acumulación
    personasSembradas.value = []
    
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

// Computed para personas filtradas y ordenadas
const personasFiltradasYOrdenadas = computed(() => {
  let personas = [...personasFiltradas.value]
  
  // Ordenar según la configuración
  personas.sort((a, b) => {
    let valorA, valorB
    
    switch (orden.value.columna) {
      case 'id':
        valorA = tipoListado.value === 'uba' ? a.id_uba : a.id_racimo
        valorB = tipoListado.value === 'uba' ? b.id_uba : b.id_racimo
        break
      case 'nombre':
        valorA = (a.nombre_persona || '').toLowerCase()
        valorB = (b.nombre_persona || '').toLowerCase()
        break
      case 'apellido':
        valorA = (a.primer_apellido || '').toLowerCase()
        valorB = (b.primer_apellido || '').toLowerCase()
        break
      default:
        // Por defecto ordenar por ID
        valorA = tipoListado.value === 'uba' ? a.id_uba : a.id_racimo
        valorB = tipoListado.value === 'uba' ? b.id_uba : b.id_racimo
    }
    
    // Comparar valores
    if (valorA < valorB) {
      return orden.value.direccion === 'asc' ? -1 : 1
    }
    if (valorA > valorB) {
      return orden.value.direccion === 'asc' ? 1 : -1
    }
    return 0
  })
  
  return personas
})

// Función para cambiar ordenamiento
const cambiarOrden = (columna) => {
  if (orden.value.columna === columna) {
    // Si es la misma columna, cambiar dirección
    orden.value.direccion = orden.value.direccion === 'asc' ? 'desc' : 'asc'
  } else {
    // Si es diferente columna, establecer ascendente por defecto
    orden.value.columna = columna
    orden.value.direccion = 'asc'
  }
}

// Computed para validar si se puede guardar
const puedeGuardar = computed(() => {
  if (tipoCambio.value === 'persona') {
    return nuevaPersonaId.value !== ''
  } else if (tipoCambio.value === 'uba') {
    if (tipoListado.value === 'uba') {
      return nuevaUbaId.value !== ''
    } else {
      return nuevoRacimoId.value !== ''
    }
  }
  return false
})

// Abrir modal de edición
const abrirModalEdicion = async (persona) => {
  personaAEditar.value = persona
  tipoCambio.value = 'persona'
  nuevaPersonaId.value = ''
  nuevaUbaId.value = ''
  nuevoRacimoId.value = ''
  showModalEdicion.value = true
  
  // Cargar datos para selects
  try {
    // Cargar personas disponibles para esta casa
    const todasPersonas = await sembradoStore.getTodasLasPersonas()
    personasDisponibles.value = todasPersonas.filter(p => 
      p.id_casa === persona.id_casa && p.id_persona !== persona.id_persona
    )
    
    if (tipoListado.value === 'uba') {
      // Cargar otras UBA disponibles
      ubasDisponibles.value = personasSembradas.value.filter(u => 
        u.id_uba !== persona.id_uba
      )
    } else {
      // Cargar otros racimos disponibles
      racimosDisponibles.value = personasSembradas.value.filter(r => 
        r.id_racimo !== persona.id_racimo
      )
    }
  } catch (error) {
    console.error('Error al cargar datos para edición:', error)
    mostrarError('Error al cargar datos para edición')
  }
}

// Cerrar modal de edición
const cerrarModalEdicion = () => {
  showModalEdicion.value = false
  personaAEditar.value = null
  tipoCambio.value = 'persona'
  nuevaPersonaId.value = ''
  nuevaUbaId.value = ''
  nuevoRacimoId.value = ''
}

// Guardar cambios
const guardarCambios = async () => {
  try {
    if (tipoCambio.value === 'persona') {
      // Cambiar persona en la misma UBA/Racimo
      if (tipoListado.value === 'uba') {
        await sembradoStore.actualizarPersonaEnUBA(personaAEditar.value.id_uba, nuevaPersonaId.value)
      } else {
        await sembradoStore.actualizarPersonaEnRacimo(personaAEditar.value.id_racimo, nuevaPersonaId.value)
      }
    } else if (tipoCambio.value === 'uba') {
      // Cambiar persona a otra UBA o Racimo
      if (tipoListado.value === 'uba') {
        await sembradoStore.moverPersonaAUba(personaAEditar.value.id_persona, nuevaUbaId.value)
      } else {
        await sembradoStore.moverPersonaARacimo(personaAEditar.value.id_persona, nuevoRacimoId.value)
      }
    }
    
    mostrarExito('Cambios guardados correctamente')
    cerrarModalEdicion()
    await cargarPersonasSembradas()
  } catch (error) {
    console.error('Error al guardar cambios:', error)
    mostrarError(error.message || 'Error al guardar cambios')
  }
}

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

// Watchers
watch(tipoListado, async () => {
  casaSeleccionada.value = ''
  // Resetear tipo de cambio cuando cambia el tipo de listado
  tipoCambio.value = 'persona'
  // Resetear ordenamiento a ID ascendente
  orden.value = { columna: 'id', direccion: 'asc' }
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