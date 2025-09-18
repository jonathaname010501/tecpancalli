<script setup>
import { ref } from 'vue';
import { useForm, Field, ErrorMessage } from 'vee-validate';
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import { useAlmacenamientoPersonal } from "@/stores/almacenamiento";
import etiquetasDisponibles from "@/assets/data/etiquetas.json";

// Stores
const authStore = useAuthStore();
const userStore = useUserStore();
const almacenamiento = useAlmacenamientoPersonal();

// Referencias
const geoLocalizacionRef = ref(null);
const identificacionRef = ref(null);
const fotosAfectacionesRef = ref(null);

// Estados reactivos
const identificacionPreview = ref(null);
const fotosAfectacionesPreview = ref([]);
const mostrarDescripcionMedicamentos = ref(false);
const ubicacionError = ref(null);
const showSuccessModal = ref(false);
const showErrorModal = ref(false);
const errorMessage = ref('');
const nivelAfectacionSeleccionado = ref('');

// Coordenadas
const userLocation = ref(null);

// Reglas de validación personalizadas
const validatePrimerApellido = (value) => {
  if (!value) return 'El primer apellido es requerido';
  return true;
};

const validateSegundoApellido = (value) => {
  if (!value) return 'El segundo apellido es requerido';
  return true;
};

const validateNombres = (value) => {
  if (!value) return 'El nombre es requerido';
  return true;
};

const validateColonia = (value) => {
  if (!value) return 'La colonia es requerida';
  return true;
};

const validateCalle = (value) => {
  if (!value) return 'La calle es requerida';
  return true;
};

const validateNext = (value) => {
  if (!value) return 'El número exterior es requerido';
  return true;
};

const validateTelefono = (value) => {
  if (value && value !== '') {
    if (!/^[0-9]{10}$/.test(value)) {
      return 'Teléfono debe tener 10 dígitos sin espacios ni guiones';
    }
  }
  return true;
};

const validateTelefonoRequerido = (value) => {
  if (!value) return 'El teléfono móvil es requerido';
  if (!/^[0-9]{10}$/.test(value)) {
    return 'Teléfono debe tener 10 dígitos sin espacios ni guiones';
  }
  return true;
};

const validateNumero = (value) => {
  if (value === '' || value === null || value === undefined) return 'Este campo es requerido';
  const num = parseInt(value);
  if (isNaN(num) || num < 0) return 'Debe ser 0 o más';
  return true;
};

const validateIdentificacion = (value) => {
  if (!value) return 'La identificación es requerida';
  return true;
};

const validateUbicacion = (value) => {
  if (!value) return 'La ubicación es requerida';
  return true;
};

const validateTipoVivienda = (value) => {
  if (!value) return 'El tipo de vivienda es requerido';
  return true;
};

const validateNivelAfectacion = (value) => {
  if (!value) return 'El nivel de afectación es requerido';
  return true;
};

const validateAseguradora = (value) => {
  if (!value) return 'Este campo es requerido';
  return true;
};

const validateMedicamentos = (value) => {
  if (!value) return 'Este campo es requerido';
  return true;
};

const validateDescripcionMedicamentos = (value) => {
  if (mostrarDescripcionMedicamentos.value && !value) {
    return 'La descripción de medicamentos es requerida';
  }
  return true;
};

const validateDescripcionAfectaciones = (value) => {
  if (!value) return 'La descripción de afectaciones es requerida';
  return true;
};

// Formulario con VeeValidate y validación personalizada
const { handleSubmit, errors, isSubmitting, resetForm } = useForm({
  validateOnMount: false,
  validateOnBlur: true,
  validateOnChange: true
});

// Manejar envío del formulario
const onSubmit = handleSubmit(async (values) => {
  // Validar todos los campos antes de enviar
  const validations = [
    validatePrimerApellido(values.primerApellido),
    validateSegundoApellido(values.segundoApellido),
    validateNombres(values.nombres),
    validateColonia(values.colonia),
    validateCalle(values.calle),
    validateNext(values.next),
    validateTelefono(values.tfijo),
    validateTelefonoRequerido(values.tmovil),
    validateNumero(values.adultos),
    validateNumero(values.infantes),
    validateNumero(values.mayores),
    validateIdentificacion(values.identificacion),
    validateUbicacion(values.ubicacion),
    validateTipoVivienda(values.tipoVivienda),
    validateNivelAfectacion(values.nivelAfectacion),
    validateAseguradora(values.aseguradoraVisitada),
    validateMedicamentos(values.necesitaMedicamentos),
    validateDescripcionMedicamentos(values.descripcionMedicamentos),
    validateDescripcionAfectaciones(values.descripcionAfectaciones)
  ];

  const hasErrors = validations.some(validation => validation !== true);
  if (hasErrors) {
    const firstError = validations.find(validation => validation !== true);
    errorMessage.value = typeof firstError === 'string' ? firstError : 'Error de validación';
    showErrorModal.value = true;
    return;
  }

  try {
    // Aquí iría la lógica para enviar los datos
    console.log('Formulario enviado:', values);
    
    // Simular envío
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    showSuccessModal.value = true;
  } catch (error) {
    errorMessage.value = 'Error al enviar el formulario. Por favor intente de nuevo.';
    showErrorModal.value = true;
  }
});

// Manejar coordenadas de geolocalización
const handleCoords = (coords) => {
  userLocation.value = coords;
  ubicacionError.value = null;
};

// Manejar cambio de identificación
const handleIdentificacionChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      errorMessage.value = 'Solo se permiten archivos JPG, JPEG y PDF';
      showErrorModal.value = true;
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      identificacionPreview.value = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

// Manejar cambio de fotos de afectaciones
const handleFotosAfectacionesChange = (event) => {
  const files = Array.from(event.target.files);
  
  // Validar tipos de archivo
  for (let file of files) {
    const validTypes = ['image/jpeg', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      errorMessage.value = 'Solo se permiten archivos JPG, JPEG y PDF';
      showErrorModal.value = true;
      return;
    }
  }
  
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      fotosAfectacionesPreview.value.push(e.target.result);
    };
    reader.readAsDataURL(file);
  });
};

// Eliminar foto de afectación
const eliminarFotoAfectacion = (index) => {
  fotosAfectacionesPreview.value.splice(index, 1);
};

// Manejar cambio en necesidad de medicamentos
const handleMedicamentosChange = (event) => {
  mostrarDescripcionMedicamentos.value = event.target.value === 'si';
};

// Manejar cambio en nivel de afectación
const handleNivelAfectacionChange = (event) => {
  nivelAfectacionSeleccionado.value = event.target.value;
};

// Limpiar formulario
const limpiarFormulario = () => {
  resetForm();
  identificacionPreview.value = null;
  fotosAfectacionesPreview.value = [];
  mostrarDescripcionMedicamentos.value = false;
  ubicacionError.value = null;
  nivelAfectacionSeleccionado.value = '';
  if (identificacionRef.value) identificacionRef.value.value = '';
  if (fotosAfectacionesRef.value) fotosAfectacionesRef.value.value = '';
};

// Cerrar modales
const cerrarSuccessModal = () => {
  showSuccessModal.value = false;
  limpiarFormulario();
};

const cerrarErrorModal = () => {
  showErrorModal.value = false;
  errorMessage.value = '';
};

// Función para incrementar número
const incrementarNumero = (fieldName) => {
  const input = document.getElementById(fieldName);
  if (input) {
    let value = parseInt(input.value) || 0;
    value++;
    input.value = value;
    // Trigger validation
    input.dispatchEvent(new Event('input'));
  }
};

// Función para decrementar número
const decrementarNumero = (fieldName) => {
  const input = document.getElementById(fieldName);
  if (input) {
    let value = parseInt(input.value) || 0;
    if (value > 0) {
      value--;
      input.value = value;
      // Trigger validation
      input.dispatchEvent(new Event('input'));
    }
  }
};
</script>

<template>
  <Header variante="normal" />

  <main class="min-h-screen bg-gray-50">
    <!-- Sección de bienvenida -->
    <section class="text-center mx-auto py-6 px-4">
      <h2 class="text-2xl font-bold text-guinda-100 mb-2">
        Operativo Tlaloque
      </h2>
      <p class="text-gray-600 mb-4">
        Cédula de daños por inundación.
      </p>
      <div class="bg-red-50 border border-red-200 rounded-lg p-3 mx-2">
        <p class="text-red-700 text-sm font-medium">
          Recuerda que el llenado de este formato es por familia afectada.
        </p>
      </div>
    </section>

    <!-- Formulario -->
    <section class="px-4 pb-8">
      <div class="max-w-3xl mx-auto bg-white p-4 rounded-lg shadow-sm border">
        <form @submit.prevent="onSubmit" class="space-y-6">
          <!-- 1. Datos de identificación -->
          <section class="space-y-4">
            <h3 class="text-xl font-semibold text-center text-gray-800 border-b pb-2 flex items-center justify-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
              1. Datos de identificación
            </h3>
            
            <div class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label for="primerApellido" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                    Primer Apellido *
                  </label>
                  <Field 
                    name="primerApellido" 
                    type="text" 
                    id="primerApellido"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.primerApellido }"
                    :validate="validatePrimerApellido"
                  />
                  <ErrorMessage name="primerApellido" class="text-red-500 text-sm mt-1" />
                </div>
                <div>
                  <label for="segundoApellido" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                    Segundo Apellido *
                  </label>
                  <Field 
                    name="segundoApellido" 
                    type="text" 
                    id="segundoApellido"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.segundoApellido }"
                    :validate="validateSegundoApellido"
                  />
                  <ErrorMessage name="segundoApellido" class="text-red-500 text-sm mt-1" />
                </div>
                <div>
                  <label for="nombres" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                    </svg>
                    Nombre(s) *
                  </label>
                  <Field 
                    name="nombres" 
                    type="text" 
                    id="nombres"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.nombres }"
                    :validate="validateNombres"
                  />
                  <ErrorMessage name="nombres" class="text-red-500 text-sm mt-1" />
                </div>
              </div>

              <div>
                <label for="colonia" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                  </svg>
                  Colonia *
                </label>
                <Field 
                  name="colonia" 
                  type="text" 
                  id="colonia"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                  :class="{ 'border-red-500': errors.colonia }"
                  :validate="validateColonia"
                />
                <ErrorMessage name="colonia" class="text-red-500 text-sm mt-1" />
              </div>

              <div>
                <label for="calle" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                  </svg>
                  Calle *
                </label>
                <Field 
                  name="calle" 
                  type="text" 
                  id="calle"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                  :class="{ 'border-red-500': errors.calle }"
                  :validate="validateCalle"
                />
                <ErrorMessage name="calle" class="text-red-500 text-sm mt-1" />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="next" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                    </svg>
                    Número Exterior *
                  </label>
                  <Field 
                    name="next" 
                    type="text" 
                    id="next"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.next }"
                    :validate="validateNext"
                  />
                  <ErrorMessage name="next" class="text-red-500 text-sm mt-1" />
                </div>
                <div>
                  <label for="nint" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                    </svg>
                    Número Interior
                  </label>
                  <Field 
                    name="nint" 
                    type="text" 
                    id="nint"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="tfijo" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                    </svg>
                    Teléfono Fijo (10 dígitos)
                  </label>
                  <Field 
                    name="tfijo" 
                    type="tel" 
                    id="tfijo"
                    maxlength="10"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.tfijo }"
                    :validate="validateTelefono"
                    placeholder="5512345678"
                  />
                  <ErrorMessage name="tfijo" class="text-red-500 text-sm mt-1" />
                </div>
                <div>
                  <label for="tmovil" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                    </svg>
                    Teléfono Móvil (10 dígitos) *
                  </label>
                  <Field 
                    name="tmovil" 
                    type="tel" 
                    id="tmovil"
                    maxlength="10"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.tmovil }"
                    :validate="validateTelefonoRequerido"
                    placeholder="5512345678"
                  />
                  <ErrorMessage name="tmovil" class="text-red-500 text-sm mt-1" />
                </div>
              </div>

              <div class="bg-gray-50 p-4 rounded-lg">
                <p class="font-medium text-gray-800 mb-3 flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                  Integrantes de la familia:
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label for="adultos" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                      Adultos *
                    </label>
                    <div class="relative">
                      <Field 
                        name="adultos" 
                        type="number" 
                        id="adultos"
                        min="0"
                        class="w-full px-3 py-2 pr-16 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                        :class="{ 'border-red-500': errors.adultos }"
                        :validate="validateNumero"
                      />
                      <div class="absolute inset-y-0 right-0 flex items-center">
                        <button
                          type="button"
                          @click="decrementarNumero('adultos')"
                          class="px-2 py-1 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-l"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          @click="incrementarNumero('adultos')"
                          class="px-2 py-1 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-r border-l"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <ErrorMessage name="adultos" class="text-red-500 text-sm mt-1" />
                  </div>
                  <div>
                    <label for="infantes" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                      Niños *
                    </label>
                    <div class="relative">
                      <Field 
                        name="infantes" 
                        type="number" 
                        id="infantes"
                        min="0"
                        class="w-full px-3 py-2 pr-16 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                        :class="{ 'border-red-500': errors.infantes }"
                        :validate="validateNumero"
                      />
                      <div class="absolute inset-y-0 right-0 flex items-center">
                        <button
                          type="button"
                          @click="decrementarNumero('infantes')"
                          class="px-2 py-1 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-l"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          @click="incrementarNumero('infantes')"
                          class="px-2 py-1 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-r border-l"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <ErrorMessage name="infantes" class="text-red-500 text-sm mt-1" />
                  </div>
                  <div>
                    <label for="mayores" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                      Adultos Mayores *
                    </label>
                    <div class="relative">
                      <Field 
                        name="mayores" 
                        type="number" 
                        id="mayores"
                        min="0"
                        class="w-full px-3 py-2 pr-16 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                        :class="{ 'border-red-500': errors.mayores }"
                        :validate="validateNumero"
                      />
                      <div class="absolute inset-y-0 right-0 flex items-center">
                        <button
                          type="button"
                          @click="decrementarNumero('mayores')"
                          class="px-2 py-1 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-l"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          @click="incrementarNumero('mayores')"
                          class="px-2 py-1 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-r border-l"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <ErrorMessage name="mayores" class="text-red-500 text-sm mt-1" />
                  </div>
                </div>
              </div>

              <div>
                <label class="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h6m-6 0V9a2 2 0 012-2h2a2 2 0 012 2v2m-6 0h-2a2 2 0 01-2-2V9a2 2 0 012-2h2a2 2 0 012 2v2z"></path>
                  </svg>
                  Identificación oficial *
                </label>
                <div class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input 
                    type="file" 
                    ref="identificacionRef"
                    accept="image/jpeg,image/jpg,application/pdf"
                    class="hidden"
                    @change="handleIdentificacionChange"
                  />
                  <button
                    type="button"
                    @click="$refs.identificacionRef.click()"
                    class="text-guinda-100 hover:text-guinda-200 flex flex-col items-center justify-center w-full"
                  >
                    <svg class="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    <span class="text-sm">Subir foto de identificación</span>
                    <span class="text-xs text-gray-500 mt-1">JPG, JPEG o PDF</span>
                  </button>
                  <div v-if="identificacionPreview" class="mt-3">
                    <img 
                      v-if="identificacionPreview.includes('image')"
                      :src="identificacionPreview" 
                      alt="Vista previa de identificación" 
                      class="max-w-full h-32 object-cover rounded"
                    />
                    <div v-else class="text-center text-sm text-gray-600">
                      Archivo PDF seleccionado
                    </div>
                  </div>
                </div>
                <ErrorMessage name="identificacion" class="text-red-500 text-sm mt-1" />
              </div>
            </div>
          </section>

          <!-- 2. Vivienda -->
          <section class="space-y-4">
            <h3 class="text-xl font-semibold text-center text-gray-800 border-b pb-2 flex items-center justify-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
              </svg>
              2. Vivienda
            </h3>
            
            <div class="space-y-4">
              <div class="bg-gray-50 p-4 rounded-lg">
                <label class="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                  Ubicación de la vivienda *
                </label>
                <GeoLocalizacion 
                  ref="geoLocalizacionRef"
                  modo="geolocalizacion"
                  :permite-pinpoint="true"
                  @coords-updated="handleCoords"
                />
                <div v-if="ubicacionError" class="text-red-500 text-sm mt-2">
                  {{ ubicacionError }}
                </div>
                <ErrorMessage name="ubicacion" class="text-red-500 text-sm mt-1" />
              </div>

              <div class="bg-gray-50 p-4 rounded-lg">
                <label class="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                  </svg>
                  Tipo de vivienda *
                </label>
                <div class="space-y-2">
                  <label class="flex items-center p-3 rounded border border-gray-200 hover:bg-gray-50">
                    <Field 
                      name="tipoVivienda" 
                      type="radio" 
                      value="1"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="validateTipoVivienda"
                    />
                    <span class="ml-2 text-sm text-gray-700">Casa particular</span>
                  </label>
                  <label class="flex items-center p-3 rounded border border-gray-200 hover:bg-gray-50">
                    <Field 
                      name="tipoVivienda" 
                      type="radio" 
                      value="2"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="validateTipoVivienda"
                    />
                    <span class="ml-2 text-sm text-gray-700">Condominio (un solo edificio)</span>
                  </label>
                  <label class="flex items-center p-3 rounded border border-gray-200 hover:bg-gray-50">
                    <Field 
                      name="tipoVivienda" 
                      type="radio" 
                      value="3"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="validateTipoVivienda"
                    />
                    <span class="ml-2 text-sm text-gray-700">Unidad Habitacional (varios edificios)</span>
                  </label>
                </div>
                <ErrorMessage name="tipoVivienda" class="text-red-500 text-sm mt-1" />
              </div>

              <div class="bg-gray-50 p-4 rounded-lg">
                <label class="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                  Nivel de afectación *
                </label>
                <div class="space-y-3">
                  <label class="flex items-center p-3 rounded border-2 border-green-300 bg-green-100 hover:bg-green-200">
                    <Field 
                      name="nivelAfectacion" 
                      type="radio" 
                      value="verde"
                      class="h-4 w-4 text-green-700 focus:ring-green-600"
                      :validate="validateNivelAfectacion"
                      @change="handleNivelAfectacionChange"
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium">0 a 14.9 - Verde</span>
                  </label>
                  <label class="flex items-center p-3 rounded border-2 border-orange-300 bg-orange-100 hover:bg-orange-200">
                    <Field 
                      name="nivelAfectacion" 
                      type="radio" 
                      value="naranja"
                      class="h-4 w-4 text-orange-700 focus:ring-orange-600"
                      :validate="validateNivelAfectacion"
                      @change="handleNivelAfectacionChange"
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium">15 a 44.9 - Naranja</span>
                  </label>
                  <label class="flex items-center p-3 rounded border-2 border-red-400 bg-red-100 hover:bg-red-200">
                    <Field 
                      name="nivelAfectacion" 
                      type="radio" 
                      value="rojo"
                      class="h-4 w-4 text-red-700 focus:ring-red-600"
                      :validate="validateNivelAfectacion"
                      @change="handleNivelAfectacionChange"
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium">45 a 149.9 - Rojo</span>
                  </label>
                  <label class="flex items-center p-3 rounded border-2 border-purple-400 bg-purple-100 hover:bg-purple-200">
                    <Field 
                      name="nivelAfectacion" 
                      type="radio" 
                      value="morado"
                      class="h-4 w-4 text-purple-700 focus:ring-purple-600"
                      :validate="validateNivelAfectacion"
                      @change="handleNivelAfectacionChange"
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium">150 o más - Morado</span>
                  </label>
                </div>
                <ErrorMessage name="nivelAfectacion" class="text-red-500 text-sm mt-1" />
              </div>
            </div>
          </section>

          <!-- 3. Descripción de las afectaciones -->
          <section class="space-y-4">
            <h3 class="text-xl font-semibold text-center text-gray-800 border-b pb-2 flex items-center justify-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              3. Descripción de las afectaciones
            </h3>
            
            <div class="space-y-6 bg-gray-50 p-4 rounded-lg">
              <div>
                <label class="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                  </svg>
                  ¿El domicilio ya fue visitado por la compañía aseguradora? *
                </label>
                <div class="flex space-x-4">
                  <label class="flex items-center p-2 rounded border border-gray-200 hover:bg-gray-50">
                    <Field 
                      name="aseguradoraVisitada" 
                      type="radio" 
                      value="si"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="validateAseguradora"
                    />
                    <span class="ml-2 text-sm text-gray-700">Sí</span>
                  </label>
                  <label class="flex items-center p-2 rounded border border-gray-200 hover:bg-gray-50">
                    <Field 
                      name="aseguradoraVisitada" 
                      type="radio" 
                      value="no"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="validateAseguradora"
                    />
                    <span class="ml-2 text-sm text-gray-700">No</span>
                  </label>
                </div>
                <ErrorMessage name="aseguradoraVisitada" class="text-red-500 text-sm mt-1" />
              </div>

              <div>
                <label class="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
                  </svg>
                  ¿Algún integrante necesita medicamentos? *
                </label>
                <div class="flex space-x-4 mb-3">
                  <label class="flex items-center p-2 rounded border border-gray-200 hover:bg-gray-50">
                    <Field 
                      name="necesitaMedicamentos" 
                      type="radio" 
                      value="si"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="validateMedicamentos"
                      @change="handleMedicamentosChange"
                    />
                    <span class="ml-2 text-sm text-gray-700">Sí</span>
                  </label>
                  <label class="flex items-center p-2 rounded border border-gray-200 hover:bg-gray-50">
                    <Field 
                      name="necesitaMedicamentos" 
                      type="radio" 
                      value="no"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="validateMedicamentos"
                      @change="handleMedicamentosChange"
                    />
                    <span class="ml-2 text-sm text-gray-700">No</span>
                  </label>
                </div>
                <ErrorMessage name="necesitaMedicamentos" class="text-red-500 text-sm mt-1" />
                
                <div v-if="mostrarDescripcionMedicamentos">
                  <label for="descripcionMedicamentos" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    Describa los medicamentos necesarios *
                  </label>
                  <Field 
                    as="textarea"
                    name="descripcionMedicamentos" 
                    id="descripcionMedicamentos"
                    rows="3"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.descripcionMedicamentos }"
                    :validate="validateDescripcionMedicamentos"
                    placeholder="Describa los medicamentos que necesita cada integrante..."
                  />
                  <ErrorMessage name="descripcionMedicamentos" class="text-red-500 text-sm mt-1" />
                </div>
              </div>

              <div>
                <label for="descripcionAfectaciones" class="flex items-center text-sm font-medium text-gray-700 mb-1">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Describa con detalle las afectaciones que sufrió su vivienda y/o bienes materiales: infraestructura
                  (pisos, muros, techos, grietas, filtraciones), muebles, colchones, ropa, electrodomésticos *
                </label>
                <Field 
                  as="textarea"
                  name="descripcionAfectaciones" 
                  id="descripcionAfectaciones"
                  rows="5"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                  :class="{ 'border-red-500': errors.descripcionAfectaciones }"
                  :validate="validateDescripcionAfectaciones"
                  placeholder="Describa detalladamente las afectaciones..."
                />
                <ErrorMessage name="descripcionAfectaciones" class="text-red-500 text-sm mt-1" />
              </div>

              <div>
                <label class="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  Fotos adicionales de las afectaciones
                </label>
                <div class="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  <input 
                    type="file" 
                    ref="fotosAfectacionesRef"
                    accept="image/jpeg,image/jpg,application/pdf"
                    multiple
                    class="hidden"
                    @change="handleFotosAfectacionesChange"
                  />
                  <button
                    type="button"
                    @click="$refs.fotosAfectacionesRef.click()"
                    class="text-guinda-100 hover:text-guinda-200 flex flex-col items-center justify-center w-full"
                  >
                    <svg class="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    <span class="text-sm">Agregar fotos de afectaciones</span>
                    <span class="text-xs text-gray-500 mt-1">JPG, JPEG o PDF (múltiples archivos)</span>
                  </button>
                  <div v-if="fotosAfectacionesPreview.length > 0" class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <div 
                      v-for="(foto, index) in fotosAfectacionesPreview" 
                      :key="index"
                      class="relative"
                    >
                      <img 
                        v-if="foto.includes('image')"
                        :src="foto" 
                        alt="Vista previa de afectación" 
                        class="w-full h-24 object-cover rounded"
                      />
                      <div 
                        v-else 
                        class="w-full h-24 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-600"
                      >
                        PDF
                      </div>
                      <button
                        type="button"
                        @click="eliminarFotoAfectacion(index)"
                        class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Botones de acción -->
          <div class="flex flex-col sm:flex-row gap-3 pt-4">
            <Boton
              type="button"
              variante="terciario"
              tamano="grande"
              class="flex-1"
              @click="limpiarFormulario"
            >
              🧹 Limpiar
            </Boton>
            <Boton
              type="submit"
              variante="primario"
              tamano="grande"
              class="flex-1"
              :loading="isSubmitting"
            >
              {{ isSubmitting ? '📤 Enviando...' : '📤 Enviar Formulario' }}
            </Boton>
          </div>
        </form>
      </div>
    </section>

    <!-- Modal de éxito -->
    <div
      v-if="showSuccessModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <div class="text-center">
          <div class="text-4xl mb-3">✅</div>
          <h3 class="text-lg font-semibold mb-2">¡Formulario enviado!</h3>
          <p class="text-gray-600 mb-4">Los datos han sido registrados correctamente.</p>
          <Boton
            @click="cerrarSuccessModal"
            variante="primario"
            tamano="pequeno"
          >
            Aceptar
          </Boton>
        </div>
      </div>
    </div>

    <!-- Modal de error -->
    <div
      v-if="showErrorModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <div class="text-center">
          <div class="text-4xl mb-3">❌</div>
          <h3 class="text-lg font-semibold mb-2">Error</h3>
          <p class="text-gray-600 mb-4">{{ errorMessage }}</p>
          <Boton
            @click="cerrarErrorModal"
            variante="terciario"
            tamano="pequeno"
          >
            Aceptar
          </Boton>
        </div>
      </div>
    </div>
  </main>

  <Footer class="mt-auto" />
</template>

<style scoped>
/* Corrección del warning de CSS */
input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
}

input[type="number"] {
  -moz-appearance: textfield;
  appearance: textfield;
}

/* Hacer las flechas de los inputs de número más grandes */
.relative button {
  min-width: 36px;
  min-height: 36px;
  font-size: 1.2rem;
  font-weight: bold;
}
</style>