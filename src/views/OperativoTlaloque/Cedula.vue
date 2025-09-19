<script setup>
import { ref, computed, watch } from "vue";
import { useForm, Field, ErrorMessage } from "vee-validate";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import EscannerQR from "@/components/EscannerQR.vue";

// Estados reactivos
const geoLocalizacionRef = ref(null);
const identificacionRef = ref(null);
const fotosAfectacionesRef = ref(null);
const identificacionPreview = ref(null);
const fotosAfectacionesPreview = ref([]);
const mostrarDescripcionMedicamentos = ref(false);
const ubicacionError = ref(null);
const showSuccessModal = ref(false);
const showErrorModal = ref(false);
const errorMessage = ref("");
const nivelAfectacionSeleccionado = ref("");
const aseguradoraSeleccionado = ref("");
const medicamentosSeleccionado = ref("");
const mostrarScanner = ref(false);

// Estado para el código OT
const codigoOt = ref({ letras: "", numeros: "" });

// Manejar código detectado del escáner
const handleCodigoDetectado = (codigo) => {
  if (codigo && codigo.letras && codigo.numeros) {
    codigoOt.value.letras = codigo.letras;
    codigoOt.value.numeros = codigo.numeros;
    mostrarScanner.value = false;
    console.log("✅ Código OT recibido y aplicado:", codigo);
  }
};

const handleCloseScanner = () => {
  mostrarScanner.value = false;
  console.log("Escáner cerrado");
};

// Computed para el código OT completo
const codigoOtCompleto = computed(() => {
  return `OT-${codigoOt.value.letras}${codigoOt.value.numeros}`;
});

// Validación del código OT
const validateCodigoOt = () => {
  if (!codigoOt.value.letras || !codigoOt.value.numeros) {
    return "El código OT es requerido";
  }
  if (codigoOt.value.letras.length !== 2) {
    return "Las letras deben ser 2 caracteres";
  }
  if (codigoOt.value.numeros.length !== 4) {
    return "Los números deben ser 4 dígitos";
  }
  if (!/^[a-z]{2}$/.test(codigoOt.value.letras)) {
    return "Las letras deben ser de la a-z, sin ñ";
  }
  if (!/^[0-9]{4}$/.test(codigoOt.value.numeros)) {
    return "Los números deben ser 4 dígitos";
  }
  return true;
};

// Manejar inputs de código OT
const handleLetrasInput = (event) => {
  let value = event.target.value.toLowerCase().replace(/[^a-z]/g, "");
  if (value.length > 2) value = value.substring(0, 2);
  codigoOt.value.letras = value;
};

const handleNumerosInput = (event) => {
  let value = event.target.value.replace(/[^0-9]/g, "");
  if (value.length > 4) value = value.substring(0, 4);
  codigoOt.value.numeros = value;
};

// Reglas de validación
const requiredValidation = (value, fieldName) => {
  if (!value) return `${fieldName} es requerido`;
  return true;
};

const validateTelefono = (value) => {
  if (value && !/^[0-9]{10}$/.test(value)) {
    return "Teléfono debe tener 10 dígitos";
  }
  return true;
};

const validateNumeroEstricto = (value) => {
  if (!value && value !== 0) return "Este campo es requerido";
  const num = parseInt(value);
  if (isNaN(num) || num < 0) return "Debe ser 0 o más";
  return true;
};

// Formulario
const { handleSubmit, errors, isSubmitting, resetForm } = useForm();

const onSubmit = handleSubmit(async (values) => {
  const codigoValido = validateCodigoOt();
  if (codigoValido !== true) {
    errorMessage.value = codigoValido;
    showErrorModal.value = true;
    return;
  }

  try {
    console.log("Formulario enviado:", {
      ...values,
      codigoOt: codigoOtCompleto.value,
    });
    await new Promise((resolve) => setTimeout(resolve, 1000));
    showSuccessModal.value = true;
  } catch (error) {
    errorMessage.value = "Error al enviar el formulario";
    showErrorModal.value = true;
  }
});

// Manejar geolocalización
const userLocation = ref(null);
const handleCoords = (coords) => {
  userLocation.value = coords;
  ubicacionError.value = null;
};

// Manejar archivos
const handleIdentificacionChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    const validTypes = ["image/jpeg", "image/jpg", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      errorMessage.value = "Solo se permiten archivos JPG, JPEG y PDF";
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

const handleFotosAfectacionesChange = (event) => {
  const files = Array.from(event.target.files);
  for (let file of files) {
    const validTypes = ["image/jpeg", "image/jpg", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      errorMessage.value = "Solo se permiten archivos JPG, JPEG y PDF";
      showErrorModal.value = true;
      return;
    }
  }
  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      fotosAfectacionesPreview.value.push(e.target.result);
    };
    reader.readAsDataURL(file);
  });
};

const eliminarFotoAfectacion = (index) => {
  fotosAfectacionesPreview.value.splice(index, 1);
};

// Manejar toggles
const handleAseguradoraToggle = (value) => {
  aseguradoraSeleccionado.value = value;
};

const handleMedicamentosToggle = (value) => {
  medicamentosSeleccionado.value = value;
  mostrarDescripcionMedicamentos.value = value === "si";
};

// Limpiar formulario
const limpiarFormulario = () => {
  resetForm();
  identificacionPreview.value = null;
  fotosAfectacionesPreview.value = [];
  mostrarDescripcionMedicamentos.value = false;
  nivelAfectacionSeleccionado.value = "";
  aseguradoraSeleccionado.value = "";
  medicamentosSeleccionado.value = "";
  codigoOt.value = { letras: "", numeros: "" };
  if (identificacionRef.value) identificacionRef.value.value = "";
  if (fotosAfectacionesRef.value) fotosAfectacionesRef.value.value = "";
};

// Cerrar modales
const cerrarSuccessModal = () => {
  showSuccessModal.value = false;
  limpiarFormulario();
};

const cerrarErrorModal = () => {
  showErrorModal.value = false;
  errorMessage.value = "";
};

// Manejar números con botones
const incrementarNumero = (fieldName) => {
  const input = document.getElementById(fieldName);
  if (input) {
    let value = parseInt(input.value) || 0;
    value++;
    if (value >= 0) {
      input.value = value;
      input.dispatchEvent(new Event("input"));
    }
  }
};

const decrementarNumero = (fieldName) => {
  const input = document.getElementById(fieldName);
  if (input) {
    let value = parseInt(input.value) || 0;
    if (value > 0) {
      value--;
      input.value = value;
      input.dispatchEvent(new Event("input"));
    }
  }
};

const handleInputNumerico = (event) => {
  const input = event.target;
  input.value = input.value.replace(/[^0-9]/g, "");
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
      <p class="text-gray-600 mb-4">Cédula de daños por inundación.</p>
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
          <!-- Código OT -->
          <section class="space-y-4">
            <h3
              class="text-xl font-semibold text-center text-gray-800 border-b pb-2"
            >
              📋 Código de registro
            </h3>
            <div class="space-y-4">
              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-3"
                >
                  Clave de la etiqueta*
                </label>

                <div class="flex flex-col sm:flex-row gap-3 mb-4">
                  <button
                    type="button"
                    @click="mostrarScanner = true"
                    class="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg border border-blue-200 transition-colors"
                  >
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 001 1zm0 10h2a1 1 0 001-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 001 1zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h6m-6 0V9a2 2 0 012-2h2a2 2 0 012 2v2m-6 0h-2a2 2 0 01-2-2V9a2 2 0 012-2h2a2 2 0 012 2v2z"
                      ></path>
                    </svg>
                    <span class="font-medium">Escanear QR</span>
                  </button>
                </div>

                <div class="flex flex-col items-center">
                  <div class="flex items-center space-x-2 mb-2">
                    <span
                      class="px-3 py-2 bg-gray-100 text-gray-700 font-mono rounded-md text-lg"
                      >OT-</span
                    >
                    <div class="flex space-x-2">
                      <input
                        type="text"
                        :value="codigoOt.letras"
                        @input="handleLetrasInput"
                        maxlength="2"
                        placeholder="aa"
                        class="w-16 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-center uppercase text-lg font-mono"
                        :class="{
                          'border-red-500': errors.codigoOt && !codigoOt.letras,
                        }"
                      />
                      <input
                        type="text"
                        :value="codigoOt.numeros"
                        @input="handleNumerosInput"
                        maxlength="4"
                        placeholder="1234"
                        class="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-center text-lg font-mono"
                        :class="{
                          'border-red-500':
                            errors.codigoOt && !codigoOt.numeros,
                        }"
                      />
                    </div>
                  </div>
                  <div class="text-sm text-gray-500 text-center">
                    Formato: 2 letras + 4 números
                  </div>
                </div>

                <div
                  v-if="errors.codigoOt"
                  class="text-red-500 text-sm mt-2 text-center"
                >
                  {{ errors.codigoOt }}
                </div>
              </div>
            </div>
          </section>

          <!-- Datos de identificación -->
          <section class="space-y-4">
            <h3
              class="text-xl font-semibold text-center text-gray-800 border-b pb-2"
            >
              👤 Datos de identificación
            </h3>
            <div class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      ></path>
                    </svg>
                    Primer Apellido *
                  </label>
                  <Field
                    name="primerApellido"
                    type="text"
                    id="primerApellido"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.primerApellido }"
                    :validate="(v) => requiredValidation(v, 'Primer Apellido')"
                  />
                  <ErrorMessage
                    name="primerApellido"
                    class="text-red-500 text-sm mt-1"
                  />
                </div>
                <div>
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      ></path>
                    </svg>
                    Segundo Apellido *
                  </label>
                  <Field
                    name="segundoApellido"
                    type="text"
                    id="segundoApellido"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.segundoApellido }"
                    :validate="(v) => requiredValidation(v, 'Segundo Apellido')"
                  />
                  <ErrorMessage
                    name="segundoApellido"
                    class="text-red-500 text-sm mt-1"
                  />
                </div>
                <div>
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      ></path>
                    </svg>
                    Nombre(s) *
                  </label>
                  <Field
                    name="nombres"
                    type="text"
                    id="nombres"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.nombres }"
                    :validate="(v) => requiredValidation(v, 'Nombre(s)')"
                  />
                  <ErrorMessage
                    name="nombres"
                    class="text-red-500 text-sm mt-1"
                  />
                </div>
              </div>

              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-1"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    ></path>
                  </svg>
                  Colonia *
                </label>
                <Field
                  name="colonia"
                  type="text"
                  id="colonia"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                  :class="{ 'border-red-500': errors.colonia }"
                  :validate="(v) => requiredValidation(v, 'Colonia')"
                />
                <ErrorMessage
                  name="colonia"
                  class="text-red-500 text-sm mt-1"
                />
              </div>

              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-1"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    ></path>
                  </svg>
                  Calle *
                </label>
                <Field
                  name="calle"
                  type="text"
                  id="calle"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                  :class="{ 'border-red-500': errors.calle }"
                  :validate="(v) => requiredValidation(v, 'Calle')"
                />
                <ErrorMessage name="calle" class="text-red-500 text-sm mt-1" />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                      ></path>
                    </svg>
                    Número Exterior *
                  </label>
                  <Field
                    name="next"
                    type="text"
                    id="next"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{ 'border-red-500': errors.next }"
                    :validate="(v) => requiredValidation(v, 'Número Exterior')"
                  />
                  <ErrorMessage name="next" class="text-red-500 text-sm mt-1" />
                </div>
                <div>
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                      ></path>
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
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2H5a2 2 0 00-2 2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      ></path>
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
                  <ErrorMessage
                    name="tfijo"
                    class="text-red-500 text-sm mt-1"
                  />
                </div>
                <div>
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                      ></path>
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
                    :validate="
                      (v) => {
                        const basic = requiredValidation(v, 'Teléfono Móvil');
                        if (basic !== true) return basic;
                        return validateTelefono(v);
                      }
                    "
                    placeholder="5512345678"
                  />
                  <ErrorMessage
                    name="tmovil"
                    class="text-red-500 text-sm mt-1"
                  />
                </div>
              </div>

              <div class="bg-gray-50 p-4 rounded-lg">
                <p class="font-medium text-gray-800 mb-3 flex items-center">
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    ></path>
                  </svg>
                  Integrantes de la familia:
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      class="flex items-center text-sm font-medium text-gray-700 mb-1"
                    >
                      <svg
                        class="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        ></path>
                      </svg>
                      Adultos *
                    </label>
                    <div class="relative">
                      <Field
                        name="adultos"
                        type="number"
                        id="adultos"
                        min="0"
                        @input="handleInputNumerico"
                        class="w-full px-3 py-2 pr-16 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                        :class="{ 'border-red-500': errors.adultos }"
                        :validate="validateNumeroEstricto"
                      />
                      <div class="absolute inset-y-0 right-0 flex items-center">
                        <button
                          type="button"
                          @click="decrementarNumero('adultos')"
                          class="px-3 py-2 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-l"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          @click="incrementarNumero('adultos')"
                          class="px-3 py-2 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-r border-l"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <ErrorMessage
                      name="adultos"
                      class="text-red-500 text-sm mt-1"
                    />
                  </div>
                  <div>
                    <label
                      class="flex items-center text-sm font-medium text-gray-700 mb-1"
                    >
                      <svg
                        class="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        ></path>
                      </svg>
                      Niños *
                    </label>
                    <div class="relative">
                      <Field
                        name="infantes"
                        type="number"
                        id="infantes"
                        min="0"
                        @input="handleInputNumerico"
                        class="w-full px-3 py-2 pr-16 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                        :class="{ 'border-red-500': errors.infantes }"
                        :validate="validateNumeroEstricto"
                      />
                      <div class="absolute inset-y-0 right-0 flex items-center">
                        <button
                          type="button"
                          @click="decrementarNumero('infantes')"
                          class="px-3 py-2 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-l"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          @click="incrementarNumero('infantes')"
                          class="px-3 py-2 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-r border-l"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <ErrorMessage
                      name="infantes"
                      class="text-red-500 text-sm mt-1"
                    />
                  </div>
                  <div>
                    <label
                      class="flex items-center text-sm font-medium text-gray-700 mb-1"
                    >
                      <svg
                        class="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        ></path>
                      </svg>
                      Adultos Mayores *
                    </label>
                    <div class="relative">
                      <Field
                        name="mayores"
                        type="number"
                        id="mayores"
                        min="0"
                        @input="handleInputNumerico"
                        class="w-full px-3 py-2 pr-16 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                        :class="{ 'border-red-500': errors.mayores }"
                        :validate="validateNumeroEstricto"
                      />
                      <div class="absolute inset-y-0 right-0 flex items-center">
                        <button
                          type="button"
                          @click="decrementarNumero('mayores')"
                          class="px-3 py-2 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-l"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          @click="incrementarNumero('mayores')"
                          class="px-3 py-2 text-xl font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-r border-l"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <ErrorMessage
                      name="mayores"
                      class="text-red-500 text-sm mt-1"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-2"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h6m-6 0V9a2 2 0 012-2h2a2 2 0 012 2v2m-6 0h-2a2 2 0 01-2-2V9a2 2 0 012-2h2a2 2 0 012 2v2z"
                    ></path>
                  </svg>
                  Identificación oficial *
                </label>
                <div
                  class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center"
                >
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
                    <svg
                      class="w-6 h-6 mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      ></path>
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      ></path>
                    </svg>
                    <span class="text-sm">Subir foto de identificación</span>
                    <span class="text-xs text-gray-500 mt-1"
                      >JPG, JPEG o PDF</span
                    >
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
                <ErrorMessage
                  name="identificacion"
                  class="text-red-500 text-sm mt-1"
                />
              </div>
            </div>
          </section>

          <!-- Vivienda -->
          <section class="space-y-4">
            <h3
              class="text-xl font-semibold text-center text-gray-800 border-b pb-2"
            >
              🏠 Vivienda
            </h3>
            <div class="space-y-4">
              <div class="bg-gray-50 p-4 rounded-lg">
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-3"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    ></path>
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    ></path>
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
                <ErrorMessage
                  name="ubicacion"
                  class="text-red-500 text-sm mt-1"
                />
              </div>

              <div class="bg-gray-50 p-4 rounded-lg">
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-3"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    ></path>
                  </svg>
                  Tipo de vivienda *
                </label>
                <div class="space-y-2">
                  <label
                    class="flex items-center p-3 rounded border border-gray-200 hover:bg-gray-50"
                  >
                    <Field
                      name="tipoVivienda"
                      type="radio"
                      value="1"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="
                        (v) => requiredValidation(v, 'Tipo de vivienda')
                      "
                    />
                    <span class="ml-2 text-sm text-gray-700"
                      >Casa particular</span
                    >
                  </label>
                  <label
                    class="flex items-center p-3 rounded border border-gray-200 hover:bg-gray-50"
                  >
                    <Field
                      name="tipoVivienda"
                      type="radio"
                      value="2"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="
                        (v) => requiredValidation(v, 'Tipo de vivienda')
                      "
                    />
                    <span class="ml-2 text-sm text-gray-700"
                      >Condominio (un solo edificio)</span
                    >
                  </label>
                  <label
                    class="flex items-center p-3 rounded border border-gray-200 hover:bg-gray-50"
                  >
                    <Field
                      name="tipoVivienda"
                      type="radio"
                      value="3"
                      class="h-4 w-4 text-guinda-100 focus:ring-guinda-100"
                      :validate="
                        (v) => requiredValidation(v, 'Tipo de vivienda')
                      "
                    />
                    <span class="ml-2 text-sm text-gray-700"
                      >Unidad Habitacional (varios edificios)</span
                    >
                  </label>
                </div>
                <ErrorMessage
                  name="tipoVivienda"
                  class="text-red-500 text-sm mt-1"
                />
              </div>

              <div class="bg-gray-50 p-4 rounded-lg">
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-3"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 01-2-2H5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2z"
                    ></path>
                  </svg>
                  Nivel de afectación *
                </label>
                <div class="space-y-3">
                  <label
                    class="flex items-center p-3 rounded border-2 border-green-300 bg-green-100 hover:bg-green-200"
                  >
                    <Field
                      name="nivelAfectacion"
                      type="radio"
                      value="verde"
                      class="h-4 w-4 text-green-700 focus:ring-green-600"
                      :validate="
                        (v) => requiredValidation(v, 'Nivel de afectación')
                      "
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium"
                      >0 a 14.9 - Verde</span
                    >
                  </label>
                  <label
                    class="flex items-center p-3 rounded border-2 border-orange-300 bg-orange-100 hover:bg-orange-200"
                  >
                    <Field
                      name="nivelAfectacion"
                      type="radio"
                      value="naranja"
                      class="h-4 w-4 text-orange-700 focus:ring-orange-600"
                      :validate="
                        (v) => requiredValidation(v, 'Nivel de afectación')
                      "
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium"
                      >15 a 44.9 - Naranja</span
                    >
                  </label>
                  <label
                    class="flex items-center p-3 rounded border-2 border-red-400 bg-red-100 hover:bg-red-200"
                  >
                    <Field
                      name="nivelAfectacion"
                      type="radio"
                      value="rojo"
                      class="h-4 w-4 text-rojo-semaforo focus:ring-rojo-semaforo"
                      :validate="
                        (v) => requiredValidation(v, 'Nivel de afectación')
                      "
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium"
                      >45 a 149.9 - Rojo</span
                    >
                  </label>
                  <label
                    class="flex items-center p-3 rounded border-2 border-purple-400 bg-purple-100 hover:bg-purple-200"
                  >
                    <Field
                      name="nivelAfectacion"
                      type="radio"
                      value="morado"
                      class="h-4 w-4 text-purple-700 focus:ring-purple-600"
                      :validate="
                        (v) => requiredValidation(v, 'Nivel de afectación')
                      "
                    />
                    <span class="ml-2 text-sm text-gray-800 font-medium"
                      >150 o más - Morado</span
                    >
                  </label>
                </div>
                <ErrorMessage
                  name="nivelAfectacion"
                  class="text-red-500 text-sm mt-1"
                />
              </div>
            </div>
          </section>

          <!-- Descripción de las afectaciones -->
          <section class="space-y-4">
            <h3
              class="text-xl font-semibold text-center text-gray-800 border-b pb-2"
            >
              📝 Descripción de las afectaciones
            </h3>
            <div class="space-y-6 bg-gray-50 p-4 rounded-lg">
              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-2"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    ></path>
                  </svg>
                  ¿El domicilio ya fue visitado por la compañía aseguradora? *
                </label>
                <div class="flex flex-col sm:flex-row gap-3">
                  <label
                    class="flex-1 flex items-center justify-center p-4 rounded border-2 border-gray-200 hover:bg-gray-50 cursor-pointer transition-all"
                    :class="
                      aseguradoraSeleccionado === 'si'
                        ? 'border-guinda-500 bg-guinda-50 text-guinda-700'
                        : ''
                    "
                    @click="() => handleAseguradoraToggle('si')"
                  >
                    <Field
                      name="aseguradoraVisitada"
                      type="radio"
                      value="si"
                      class="sr-only"
                      :checked="aseguradoraSeleccionado === 'si'"
                    />
                    <span class="text-lg font-medium">Sí</span>
                  </label>
                  <label
                    class="flex-1 flex items-center justify-center p-4 rounded border-2 border-gray-200 hover:bg-gray-50 cursor-pointer transition-all"
                    :class="
                      aseguradoraSeleccionado === 'no'
                        ? 'border-guinda-500 bg-guinda-50 text-guinda-700'
                        : ''
                    "
                    @click="() => handleAseguradoraToggle('no')"
                  >
                    <Field
                      name="aseguradoraVisitada"
                      type="radio"
                      value="no"
                      class="sr-only"
                      :checked="aseguradoraSeleccionado === 'no'"
                    />
                    <span class="text-lg font-medium">No</span>
                  </label>
                </div>
                <ErrorMessage
                  name="aseguradoraVisitada"
                  class="text-red-500 text-sm mt-1"
                />
              </div>

              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-2"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 00-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                    ></path>
                  </svg>
                  ¿Algún integrante necesita medicamentos? *
                </label>
                <div class="flex flex-col sm:flex-row gap-3 mb-4">
                  <label
                    class="flex-1 flex items-center justify-center p-4 rounded border-2 border-gray-200 hover:bg-gray-50 cursor-pointer transition-all"
                    :class="
                      medicamentosSeleccionado === 'si'
                        ? 'border-guinda-500 bg-guinda-50 text-guinda-700'
                        : ''
                    "
                    @click="() => handleMedicamentosToggle('si')"
                  >
                    <Field
                      name="necesitaMedicamentos"
                      type="radio"
                      value="si"
                      class="sr-only"
                      :checked="medicamentosSeleccionado === 'si'"
                    />
                    <span class="text-lg font-medium">Sí</span>
                  </label>
                  <label
                    class="flex-1 flex items-center justify-center p-4 rounded border-2 border-gray-200 hover:bg-gray-50 cursor-pointer transition-all"
                    :class="
                      medicamentosSeleccionado === 'no'
                        ? 'border-guinda-500 bg-guinda-50 text-guinda-700'
                        : ''
                    "
                    @click="() => handleMedicamentosToggle('no')"
                  >
                    <Field
                      name="necesitaMedicamentos"
                      type="radio"
                      value="no"
                      class="sr-only"
                      :checked="medicamentosSeleccionado === 'no'"
                    />
                    <span class="text-lg font-medium">No</span>
                  </label>
                </div>
                <ErrorMessage
                  name="necesitaMedicamentos"
                  class="text-red-500 text-sm mt-1"
                />

                <div v-if="mostrarDescripcionMedicamentos">
                  <label
                    class="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      ></path>
                    </svg>
                    Describa los medicamentos necesarios *
                  </label>
                  <Field
                    as="textarea"
                    name="descripcionMedicamentos"
                    id="descripcionMedicamentos"
                    rows="4"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                    :class="{
                      'border-red-500': errors.descripcionMedicamentos,
                    }"
                    :validate="
                      (v) =>
                        mostrarDescripcionMedicamentos
                          ? requiredValidation(v, 'Descripción de medicamentos')
                          : true
                    "
                    placeholder="Describa los medicamentos que necesita cada integrante..."
                  />
                  <ErrorMessage
                    name="descripcionMedicamentos"
                    class="text-red-500 text-sm mt-1"
                  />
                </div>
              </div>

              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-1"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    ></path>
                  </svg>
                  Describa con detalle las afectaciones que sufrió su vivienda
                  y/o bienes materiales *
                </label>
                <Field
                  as="textarea"
                  name="descripcionAfectaciones"
                  id="descripcionAfectaciones"
                  rows="6"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100"
                  :class="{ 'border-red-500': errors.descripcionAfectaciones }"
                  :validate="
                    (v) => requiredValidation(v, 'Descripción de afectaciones')
                  "
                  placeholder="Describa detalladamente las afectaciones..."
                />
                <ErrorMessage
                  name="descripcionAfectaciones"
                  class="text-red-500 text-sm mt-1"
                />
              </div>

              <div>
                <label
                  class="flex items-center text-sm font-medium text-gray-700 mb-2"
                >
                  <svg
                    class="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    ></path>
                  </svg>
                  Fotos adicionales de las afectaciones
                </label>
                <div
                  class="border-2 border-dashed border-gray-300 rounded-lg p-4"
                >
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
                    <svg
                      class="w-6 h-6 mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      ></path>
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      ></path>
                    </svg>
                    <span class="text-sm">Agregar fotos de afectaciones</span>
                    <span class="text-xs text-gray-500 mt-1"
                      >JPG, JPEG o PDF (múltiples archivos)</span
                    >
                  </button>
                  <div
                    v-if="fotosAfectacionesPreview.length > 0"
                    class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2"
                  >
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
              {{ isSubmitting ? "📤 Enviando..." : "📤 Enviar Formulario" }}
            </Boton>
          </div>
        </form>
      </div>
    </section>

    <!-- Modal del Escáner QR -->
    <div
      v-if="mostrarScanner"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75"
    >
      <EscannerQR
        @codigoDetectado="handleCodigoDetectado"
        @cerrar="handleCloseScanner"
      />
    </div>

    <!-- Modal de éxito -->
    <div
      v-if="showSuccessModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <div class="text-center">
          <div class="text-4xl mb-3">✅</div>
          <h3 class="text-lg font-semibold mb-2">¡Formulario enviado!</h3>
          <p class="text-gray-600 mb-4">
            Los datos han sido registrados correctamente.
          </p>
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
.relative button {
  min-width: 42px;
  min-height: 42px;
  font-size: 1.2rem;
  font-weight: bold;
}
@media (max-width: 640px) {
  .p-4 {
    padding: 1rem;
  }
  .space-y-4 > * {
    margin-bottom: 1.5rem;
  }
  .space-y-6 > * {
    margin-bottom: 1.5rem;
  }
  label {
    font-size: 0.95rem;
    margin-bottom: 0.5rem !important;
  }
  .p-4.rounded-lg {
    padding: 1rem;
  }
  .p-3 {
    padding: 0.875rem;
  }
  .flex-col .flex-1 {
    min-height: 60px;
  }
}
</style>
