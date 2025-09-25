<script setup>
import { ref, onMounted } from "vue";
import { useForm, Field, ErrorMessage } from "vee-validate";
import { useSolicitudStore } from "@/stores/solicitud";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import casas from "@/assets/data/codigosFolios.json";
import jsPDF from 'jspdf';

const folioGenerado = ref('');

// Stores
const authStore = useAuthStore();
const userStore = useUserStore();
const solicitudStore = useSolicitudStore();

// Estados reactivos
const evidenciaRef = ref(null);
const evidenciaPreview = ref([]);
const showErrorModal = ref(false);
const showSuccessModal = ref(false);
const showPDFModal = ref(false);
const errorMessage = ref("");

// Geolocalización
const geoLocalizacionDomicilioRef = ref(null);
const geoLocalizacionSolicitudRef = ref(null);
const ubicacionDomicilio = ref(null);
const ubicacionSolicitud = ref(null);
const errorUbicacionDomicilio = ref(null);
const errorUbicacionSolicitud = ref(null);

// Validaciones
const requiredValidation = (value, fieldName) => {
  if (!value) return `${fieldName} es requerido`;
  return true;
};

const validateCP = (value) => {
  if (!value) return "El código postal es requerido";
  if (value.length !== 5) return "El código postal debe tener 5 caracteres";
  if (!/^\d{5}$/.test(value)) return "El código postal debe contener solo números";
  return true;
};

// Formulario
const { handleSubmit, errors, isSubmitting, resetForm, values } = useForm();

// Verificar autenticación al montar
onMounted(() => {
  if (!authStore.checkAuth()) {
    errorMessage.value = "Debe iniciar sesión para enviar una solicitud";
    showErrorModal.value = true;
    return;
  }

  // Cargar datos del usuario si no están cargados
  if (!userStore.nombre) {
    userStore.fetchUserData();
  }
});

const onSubmit = handleSubmit(async (values) => {
  // Validar campos obligatorios del formulario
  const camposFaltantes = [];

  // Validar campos del solicitante
  if (!values.primerApellido) camposFaltantes.push("Primer Apellido");
  if (!values.segundoApellido) camposFaltantes.push("Segundo Apellido");
  if (!values.nombres) camposFaltantes.push("Nombre(s)");
  if (!values.telefono) camposFaltantes.push("Teléfono de Contacto");
  if (!values.calleDomicilio) camposFaltantes.push("Calle del Domicilio");
  if (!values.numeroExteriorDomicilio) camposFaltantes.push("Número Exterior del Domicilio");
  if (!values.coloniaDomicilio) camposFaltantes.push("Colonia del Domicilio");
  if (!values.cpDomicilio) camposFaltantes.push("Código Postal del Domicilio");

  // Validar campos de la solicitud
  if (!values.afectacion) camposFaltantes.push("Afectación / Problema Reportado");
  if (!values.descripcion) camposFaltantes.push("Descripción");
  if (!values.calleSolicitud) camposFaltantes.push("Calle de la Solicitud");
  if (!values.numeroExteriorSolicitud) camposFaltantes.push("Número Exterior de la Solicitud");
  if (!values.coloniaSolicitud) camposFaltantes.push("Colonia de la Solicitud");
  if (!values.cpSolicitud) camposFaltantes.push("Código Postal de la Solicitud");

  // Validar ubicaciones
  if (!ubicacionDomicilio.value) {
    errorUbicacionDomicilio.value = "Debe seleccionar la ubicación del domicilio";
    camposFaltantes.push("Ubicación del Domicilio");
  }

  if (!ubicacionSolicitud.value) {
    errorUbicacionSolicitud.value = "Debe seleccionar la ubicación de la solicitud";
    camposFaltantes.push("Ubicación de la Solicitud");
  }

  // Validar que el usuario esté cargado
  if (!userStore.nombre || !userStore.casa) {
    camposFaltantes.push("Datos del usuario no disponibles");
  }

  // Mostrar error si hay campos faltantes
  if (camposFaltantes.length > 0) {
    // Creamos una lista HTML
    const listaCampos = camposFaltantes.map(campo => `<li class="ml-4">${campo}</li>`).join('');
    errorMessage.value = `<div><p class="text-center">Campos faltantes o inválidos:</p><ul class="list-disc mt-2">${listaCampos}</ul></div>`;
    showErrorModal.value = true;
    return;
  }

  try {
    // Generar prefijo del folio en el frontend
    const hoy = new Date();
    const yyyymmdd = [
      hoy.getFullYear(),
      String(hoy.getMonth() + 1).padStart(2, '0'),
      String(hoy.getDate()).padStart(2, '0')
    ].join('');

    // Buscar la casa en el archivo de delegaciones
    const casaSeleccionada = casas.find(casa => casa.id_casa === userStore.casa);
    const nombre_casa = casaSeleccionada ? casaSeleccionada.nombre_casa : "CDMX";

    const prefijo_folio = `${userStore.nombre}-${nombre_casa}-${yyyymmdd}-`;

    // Crear FormData manualmente
    const formData = new FormData();

    // Agregar todos los campos de texto (convertir undefined a null)
    Object.keys(values).forEach(key => {
      const value = values[key];
      // Convertir undefined a null, y strings vacíos a null para campos opcionales
      if (value === undefined || value === '') {
        formData.append(key, 'null');
      } else {
        formData.append(key, value);
      }
    });

    // Agregar coordenadas
    formData.append('lat_domicilio', ubicacionDomicilio.value.latitud);
    formData.append('lng_domicilio', ubicacionDomicilio.value.longitud);
    formData.append('lat_solicitud', ubicacionSolicitud.value.latitud);
    formData.append('lng_solicitud', ubicacionSolicitud.value.longitud);
    formData.append('prefijo_folio', prefijo_folio);

    // Agregar archivos
    if (evidenciaPreview.value.length > 0) {
      evidenciaPreview.value.forEach(item => {
        formData.append('evidencia', item.file);
      });
    }

    // Enviar a través de la store
    const respuesta = await solicitudStore.guardarSolicitud(formData);

    if (respuesta.success) {
      folioGenerado.value = respuesta.folio; // Guardar el folio

      // Mostrar modal de éxito
      showSuccessModal.value = true;
    } else {
      throw new Error(respuesta.message || "Error al guardar la solicitud");
    }
  } catch (error) {
    // Manejar diferentes tipos de errores
    if (error.response && error.response.status === 403) {
      errorMessage.value = "No tiene permiso para realizar esta acción. Por favor, verifique su sesión.";
    } else if (error.response && error.response.status === 422) {
      errorMessage.value = "Datos inválidos. Por favor, revise los campos del formulario.";
    } else {
      errorMessage.value = error.message || "Error al enviar el formulario";
    }
    showErrorModal.value = true;
    console.error("Error en onSubmit:", error);
  }
});

// Función para generar el PDF
const generarPDF = (formData, folio) => {
  const doc = new jsPDF();

  // Título del documento
  doc.setFontSize(18);
  doc.setTextColor(157, 33, 72); // Color guinda
  doc.text('Solicitud de Servicio', 105, 20, null, null, 'center');

  // Folio
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Folio: ${folio}`, 20, 35);

  // Fecha de generación
  const fecha = new Date().toLocaleDateString();
  doc.text(`Fecha: ${fecha}`, 20, 45);

  // Separador
  doc.line(20, 50, 190, 50);

  // Datos de la solicitud (segunda parte)
  doc.setFontSize(14);
  doc.setTextColor(157, 33, 72);
  doc.text('Detalles de la Solicitud', 20, 60);

  // Afectación
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Afectación: ${formData.afectacion || 'N/A'}`, 20, 70);

  // Descripción
  doc.text('Descripción:', 20, 80);
  const descripcionLines = doc.splitTextToSize(formData.descripcion || 'N/A', 170);
  doc.text(descripcionLines, 20, 85);

  // Fecha y hora (si existen)
  if (formData.fechaSolicitud) {
    doc.text(`Fecha: ${formData.fechaSolicitud}`, 20, 95 + (descripcionLines.length * 5));
  }
  if (formData.horaSolicitud) {
    doc.text(`Hora: ${formData.horaSolicitud}`, 20, 100 + (descripcionLines.length * 5));
  }

  // Dirección de la solicitud
  doc.setFontSize(14);
  doc.setTextColor(157, 33, 72);
  doc.text('Dirección de la Solicitud', 20, 110 + (descripcionLines.length * 5));

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Calle: ${formData.calleSolicitud || 'N/A'}`, 20, 120 + (descripcionLines.length * 5));
  doc.text(`Número: ${formData.numeroExteriorSolicitud || 'N/A'} ${formData.numeroInteriorSolicitud ? `Int. ${formData.numeroInteriorSolicitud}` : ''}`,
    20, 125 + (descripcionLines.length * 5));
  doc.text(`Colonia: ${formData.coloniaSolicitud || 'N/A'}`, 20, 130 + (descripcionLines.length * 5));
  doc.text(`C.P.: ${formData.cpSolicitud || 'N/A'}`, 20, 135 + (descripcionLines.length * 5));

  // Ubicación de la solicitud
  doc.text(`Ubicación: ${ubicacionSolicitud.value ? `${ubicacionSolicitud.value.latitud}, ${ubicacionSolicitud.value.longitud}` : 'N/A'}`,
    20, 140 + (descripcionLines.length * 5));

  // Guardar el PDF
  doc.save(`solicitud-${folio}.pdf`);
};

// Manejar archivos
const handleEvidenciaChange = (event) => {
  const files = Array.from(event.target.files);
  for (let file of files) {
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      errorMessage.value = "Solo se permiten archivos JPG, JPEG, PNG y PDF";
      showErrorModal.value = true;
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      errorMessage.value = "Los archivos no deben exceder 5MB";
      showErrorModal.value = true;
      return;
    }
  }

  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      evidenciaPreview.value.push({
        file: file,
        preview: e.target.result,
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  });
};

const eliminarEvidencia = (index) => {
  evidenciaPreview.value.splice(index, 1);
};

// Limpiar formulario
const limpiarFormulario = () => {
  resetForm();
  evidenciaPreview.value = [];
  ubicacionDomicilio.value = null;
  ubicacionSolicitud.value = null;
  errorUbicacionDomicilio.value = null;
  errorUbicacionSolicitud.value = null;
  if (evidenciaRef.value) evidenciaRef.value.value = "";
};

const cerrarSuccessModal = () => {
  showSuccessModal.value = false;
  folioGenerado.value = '';
  limpiarFormulario();
};

const cerrarErrorModal = () => {
  showErrorModal.value = false;
  errorMessage.value = "";
  errorUbicacionDomicilio.value = null;
  errorUbicacionSolicitud.value = null;
};

const abrirPDFModal = () => {
  showSuccessModal.value = false;
  showPDFModal.value = true;
};

const cerrarPDFModal = () => {
  showPDFModal.value = false;
  folioGenerado.value = '';
  limpiarFormulario();
};

const descargarPDF = () => {
  generarPDF(values, folioGenerado.value);
  showPDFModal.value = false;
  folioGenerado.value = '';
  limpiarFormulario();
};

// Manejar coords - Domicilio
const handleCoordsDomicilio = (coords) => {
  ubicacionDomicilio.value = {
    latitud: coords.lat,
    longitud: coords.lng
  };
  errorUbicacionDomicilio.value = null;
};

// Manejar coords - Solicitud
const handleCoordsSolicitud = (coords) => {
  ubicacionSolicitud.value = {
    latitud: coords.lat,
    longitud: coords.lng
  };
  errorUbicacionSolicitud.value = null;
};

// Solo permite números en el input de teléfono
const soloNumeros = (event) => {
  const char = String.fromCharCode(event.which);
  if (!/^\d$/.test(char)) {
    event.preventDefault();
  }
};

// Limitar la longitud del teléfono a 10 dígitos
const limitarLongitud = (event) => {
  const value = event.target.value.replace(/\D/g, '');
  if (value.length > 10) {
    event.target.value = value.slice(0, 10);
  }
};
</script>

<template>
  <Header variante="normal" />
  <main class="min-h-screen bg-marfil">
    <!-- Contenedor principal -->
    <section class="px-4 pb-12">
      <div class="max-w-2xl mx-auto">

        <!-- Encabezado -->
        <div class="text-center py-6 mb-6">
          <h1 class="titulo-1 font-bold text-guinda-100 mb-2 font-titulo">
            Formulario de Solicitudes
          </h1>
          <p class="text-gris-80 font-contenido">
            Por favor, proporcione la información solicitada.
          </p>
        </div>

        <!-- Formulario -->
        <form @submit.prevent="onSubmit" class="space-y-6">

          <!-- SECCIÓN 1: DATOS DEL SOLICITANTE -->
          <section class="bg-blanco p-6 rounded-lg shadow-sm border-l-4 border-azul-100">
            <h2 class="text-xl font-semibold text-guinda-100 mb-4 font-titulo">
              👤 Datos del Solicitante
            </h2>
            <div class="space-y-4">
              <!-- Nombres y apellidos -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="primerApellido" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                    Primer Apellido *
                  </label>
                  <Field id="primerApellido" name="primerApellido" type="text"
                    class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                    :class="{ 'border-rojo-100': errors.primerApellido }"
                    :validate="(v) => requiredValidation(v, 'Primer apellido')" />
                  <ErrorMessage name="primerApellido" class="text-rojo-100 text-sm mt-1 font-contenido" />
                </div>
                <div>
                  <label for="segundoApellido" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                    Segundo Apellido *
                  </label>
                  <Field id="segundoApellido" name="segundoApellido" type="text"
                    class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                    :class="{ 'border-rojo-100': errors.segundoApellido }"
                    :validate="(v) => requiredValidation(v, 'Segundo apellido')" />
                  <ErrorMessage name="segundoApellido" class="text-rojo-100 text-sm mt-1 font-contenido" />
                </div>
              </div>
              <div>
                <label for="nombres" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                  Nombre(s) *
                </label>
                <Field id="nombres" name="nombres" type="text"
                  class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                  :class="{ 'border-rojo-100': errors.nombres }"
                  :validate="(v) => requiredValidation(v, 'Nombre(s)')" />
                <ErrorMessage name="nombres" class="text-rojo-100 text-sm mt-1 font-contenido" />
              </div>

              <!-- Teléfono de Contacto -->
              <div>
                <label for="telefono" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                  Teléfono de Contacto *
                </label>
                <Field id="telefono" name="telefono" type="tel" inputmode="numeric" pattern="[0-9]*"
                  class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                  :class="{ 'border-rojo-100': errors.telefono }" :validate="value => {
                    if (!value) return 'Teléfono es requerido';
                    const digits = value.replace(/\D/g, '');
                    if (digits.length !== 10) return 'El teléfono debe tener exactamente 10 dígitos';
                    return true;
                  }" @keypress="soloNumeros" @input="limitarLongitud" maxlength="10" placeholder="Ej: 5512345678" />
                <ErrorMessage name="telefono" class="text-rojo-100 text-sm mt-1 font-contenido" />
              </div>
              <!-- Correo electrónico (opcional) -->
              <div>
                <label for="correo" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                  Correo Electrónico
                </label>
                <Field id="correo" name="correo" type="email"
                  class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                  :class="{ 'border-rojo-100': errors.correo }" :validate="value => {
                    if (!value) return true; // Opcional: si está vacío, es válido
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(value)) return 'Formato de correo electrónico inválido';
                    return true;
                  }" placeholder="ejemplo@dominio.com" />
                <ErrorMessage name="correo" class="text-rojo-100 text-sm mt-1 font-contenido" />
              </div>

              <!-- Subtítulo Domicilio -->
              <div class="border-t pt-4 mt-4 border-gris-40">
                <h3 class="text-lg font-medium text-gris-100 mb-3 font-titulo">Domicilio del solicitante</h3>
                <div class="space-y-4">
                  <div>
                    <label for="calleDomicilio" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                      Calle *
                    </label>
                    <Field id="calleDomicilio" name="calleDomicilio" type="text"
                      class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                      :class="{ 'border-rojo-100': errors.calleDomicilio }"
                      :validate="(v) => requiredValidation(v, 'Calle')" />
                    <ErrorMessage name="calleDomicilio" class="text-rojo-100 text-sm mt-1 font-contenido" />
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label for="numeroExteriorDomicilio"
                        class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                        Número Exterior *
                      </label>
                      <Field id="numeroExteriorDomicilio" name="numeroExteriorDomicilio" type="text"
                        class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                        :class="{ 'border-rojo-100': errors.numeroExteriorDomicilio }"
                        :validate="(v) => requiredValidation(v, 'Número exterior')" />
                      <ErrorMessage name="numeroExteriorDomicilio" class="text-rojo-100 text-sm mt-1 font-contenido" />
                    </div>
                    <div>
                      <label for="numeroInteriorDomicilio"
                        class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                        Número Interior
                      </label>
                      <Field id="numeroInteriorDomicilio" name="numeroInteriorDomicilio" type="text"
                        class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco" />
                    </div>
                  </div>
                  <div>
                    <label for="coloniaDomicilio" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                      Colonia *
                    </label>
                    <Field id="coloniaDomicilio" name="coloniaDomicilio" type="text"
                      class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                      :class="{ 'border-rojo-100': errors.coloniaDomicilio }"
                      :validate="(v) => requiredValidation(v, 'Colonia')" />
                    <ErrorMessage name="coloniaDomicilio" class="text-rojo-100 text-sm mt-1 font-contenido" />
                  </div>
                  <div>
                    <label for="cpDomicilio" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                      Código Postal *
                    </label>
                    <Field id="cpDomicilio" name="cpDomicilio" type="text" maxlength="5"
                      class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                      :class="{ 'border-rojo-100': errors.cpDomicilio }" :validate="validateCP" placeholder="12345" />
                    <ErrorMessage name="cpDomicilio" class="text-rojo-100 text-sm mt-1 font-contenido" />
                  </div>
                </div>
              </div>

              <!-- Ubicación del Domicilio -->
              <div class="mt-6">
                <label class="block text-base font-medium text-gris-100 mb-3 font-contenido">
                  Ubicación del Domicilio *
                </label>
                <div class="bg-gris-10 p-4 rounded-md border border-azul-100">
                  <GeoLocalizacion ref="geoLocalizacionDomicilioRef" modo="geolocalizacion" :key="'domicilio-map'"
                    :permite-pinpoint="true" @coords-updated="handleCoordsDomicilio" />
                  <div v-if="errorUbicacionDomicilio" class="text-rojo-100 text-sm mt-2 font-contenido">
                    {{ errorUbicacionDomicilio }}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- SECCIÓN 2: DETALLES DE LA SOLICITUD -->
          <section class="bg-blanco p-6 rounded-lg shadow-sm border-l-4 border-guinda-100">
            <h2 class="text-xl font-semibold text-guinda-100 mb-4 font-titulo">
              📝 Detalles de la Solicitud
            </h2>
            <div class="space-y-4">
              <!-- Afectación -->
              <div>
                <label for="afectacion" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                  Afectación / Problema Reportado *
                </label>
                <div class="relative">
                  <Field id="afectacion" name="afectacion" type="text" maxlength="25"
                    class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                    :class="{ 'border-rojo-100': errors.afectacion }" :validate="value => {
                      if (!value) return 'Afectación es requerida';
                      if (value.length > 25) return 'Máximo 25 caracteres';
                      return true;
                    }" placeholder="Ej: Fuga de agua" />
                  <div class="absolute bottom-2 right-3 text-xs text-gris-60 pointer-events-none">
                    {{ values.afectacion?.length || 0 }}/25
                  </div>
                </div>
                <ErrorMessage name="afectacion" class="text-rojo-100 text-sm mt-1 font-contenido" />
              </div>

              <!-- Descripción -->
              <div>
                <label for="descripcion" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                  Descripción *
                </label>
                <Field id="descripcion" as="textarea" name="descripcion" rows="5"
                  class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco resize-none"
                  :class="{ 'border-rojo-100': errors.descripcion }"
                  :validate="(v) => requiredValidation(v, 'Descripción')" placeholder="Describa detalladamente..." />
                <ErrorMessage name="descripcion" class="text-rojo-100 text-sm mt-1 font-contenido" />
              </div>

              <!-- Fecha y Hora (opcionales) -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="fechaSolicitud" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                    Fecha (opcional)
                  </label>
                  <Field id="fechaSolicitud" name="fechaSolicitud" type="date"
                    class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                    :class="{ 'border-rojo-100': errors.fechaSolicitud }" />
                  <ErrorMessage name="fechaSolicitud" class="text-rojo-100 text-sm mt-1 font-contenido" />
                </div>
                <div>
                  <label for="horaSolicitud" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                    Hora (opcional)
                  </label>
                  <Field id="horaSolicitud" name="horaSolicitud" type="time"
                    class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                    :class="{ 'border-rojo-100': errors.horaSolicitud }" />
                  <ErrorMessage name="horaSolicitud" class="text-rojo-100 text-sm mt-1 font-contenido" />
                </div>
              </div>

              <!-- Dirección de la Solicitud -->
              <div class="border-t pt-4 mt-4 border-gris-40">
                <h3 class="text-lg font-medium text-gris-100 mb-3 font-titulo">Dirección de la Solicitud</h3>
                <div class="space-y-4">
                  <div>
                    <label for="calleSolicitud" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                      Calle *
                    </label>
                    <Field id="calleSolicitud" name="calleSolicitud" type="text"
                      class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                      :class="{ 'border-rojo-100': errors.calleSolicitud }"
                      :validate="(v) => requiredValidation(v, 'Calle')" />
                    <ErrorMessage name="calleSolicitud" class="text-rojo-100 text-sm mt-1 font-contenido" />
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label for="numeroExteriorSolicitud"
                        class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                        Número Exterior *
                      </label>
                      <Field id="numeroExteriorSolicitud" name="numeroExteriorSolicitud" type="text"
                        class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                        :class="{ 'border-rojo-100': errors.numeroExteriorSolicitud }"
                        :validate="(v) => requiredValidation(v, 'Número exterior')" />
                      <ErrorMessage name="numeroExteriorSolicitud" class="text-rojo-100 text-sm mt-1 font-contenido" />
                    </div>
                    <div>
                      <label for="numeroInteriorSolicitud"
                        class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                        Número Interior
                      </label>
                      <Field id="numeroInteriorSolicitud" name="numeroInteriorSolicitud" type="text"
                        class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco" />
                    </div>
                  </div>
                  <div>
                    <label for="coloniaSolicitud" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                      Colonia *
                    </label>
                    <Field id="coloniaSolicitud" name="coloniaSolicitud" type="text"
                      class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                      :class="{ 'border-rojo-100': errors.coloniaSolicitud }"
                      :validate="(v) => requiredValidation(v, 'Colonia')" />
                    <ErrorMessage name="coloniaSolicitud" class="text-rojo-100 text-sm mt-1 font-contenido" />
                  </div>
                  <div>
                    <label for="cpSolicitud" class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                      Código Postal *
                    </label>
                    <Field id="cpSolicitud" name="cpSolicitud" type="text" maxlength="5"
                      class="w-full px-4 py-3 border border-gris-40 rounded-md focus:outline-none focus:ring-2 focus:ring-guinda-100 text-base font-contenido bg-blanco"
                      :class="{ 'border-rojo-100': errors.cpSolicitud }" :validate="validateCP" placeholder="12345" />
                    <ErrorMessage name="cpSolicitud" class="text-rojo-100 text-sm mt-1 font-contenido" />
                  </div>
                </div>
              </div>

              <!-- Ubicación de la Solicitud -->
              <div class="mt-6">
                <label class="block text-base font-medium text-gris-100 mb-3 font-contenido">
                  Ubicación de la Solicitud *
                </label>
                <div class="bg-gris-10 p-4 rounded-md border border-guinda-100">
                  <GeoLocalizacion ref="geoLocalizacionSolicitudRef" modo="pinpoint" :key="'solicitud-map'"
                    :permite-pinpoint="true" @coords-updated="handleCoordsSolicitud" />
                  <div v-if="errorUbicacionSolicitud" class="text-rojo-100 text-sm mt-2 font-contenido">
                    {{ errorUbicacionSolicitud }}
                  </div>
                </div>
              </div>

              <!-- Evidencia -->
              <div class="mt-6">
                <label class="block text-base font-medium text-gris-100 mb-3 font-contenido">
                  Evidencia (PDF, JPG, PNG - Máx. 5MB cada uno)
                </label>
                <div class="border-2 border-dashed border-gris-40 rounded-lg p-6 bg-gris-10">
                  <input type="file" ref="evidenciaRef" name="evidencia"
                    accept="image/jpeg,image/jpg,image/png,application/pdf" multiple class="hidden"
                    @change="handleEvidenciaChange" />

                  <!-- Campo oculto para VeeValidate -->
                  <Field name="evidencia" v-slot="{ field }">
                    <input type="hidden" v-bind="field" :value="evidenciaPreview.map(item => item.file)" />
                  </Field>

                  <button type="button" @click="$refs.evidenciaRef.click()"
                    class="text-guinda-100 hover:text-dorado-100 flex flex-col items-center justify-center w-full py-4">
                    <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z">
                      </path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    <span class="text-base font-medium font-contenido">Agregar archivos</span>
                    <span class="text-sm text-gris-80 mt-1 font-contenido">JPG, JPEG, PNG o PDF</span>
                  </button>

                  <div v-if="evidenciaPreview.length > 0" class="mt-4">
                    <div class="grid grid-cols-2 gap-3">
                      <div v-for="(evidencia, index) in evidenciaPreview" :key="index" class="relative">
                        <img v-if="evidencia.preview.includes('image')" :src="evidencia.preview" :alt="evidencia.name"
                          class="w-full h-24 object-cover rounded border border-gris-40" />
                        <div v-else
                          class="w-full h-24 bg-gris-20 rounded border border-gris-40 flex items-center justify-center text-sm text-gris-600 p-2">
                          PDF: {{ evidencia.name.substring(0, 10) }}...
                        </div>
                        <button type="button" @click="eliminarEvidencia(index)"
                          class="absolute -top-1 -right-1 bg-rojo-100 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                          aria-label="Eliminar archivo">
                          ×
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Botones de acción -->
          <div class="flex flex-col gap-3 pt-2">
            <Boton type="button" variante="terciario" tamano="grande" class="w-full" @click="limpiarFormulario">
              Limpiar Formulario
            </Boton>
            <Boton type="submit" variante="primario" tamano="grande" class="w-full" :loading="isSubmitting">
              {{ isSubmitting ? "Enviando..." : "Enviar Solicitud" }}
            </Boton>
          </div>
        </form>
      </div>
    </section>

    <!-- Modal de éxito con folio -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-blanco rounded-lg shadow-lg p-10 w-full max-w-md">
        <div class="text-center">
          <div class="text-4xl mb-4">✅</div>
          <h3 class="text-xl font-semibold mb-3 font-titulo">¡Solicitud enviada!</h3>
          <p class="text-gris-80 mb-4 font-contenido">
            Tu solicitud ha sido registrada correctamente.
          </p>

          <!-- Mostrar folio -->
          <div class="bg-gris-10 rounded-lg p-4 mb-4">
            <p class="text-sm text-gris-600 mb-1">Folio de seguimiento:</p>
            <p class="font-mono font-bold text-guinda-100 titulo-2 break-all px-2">
              {{ folioGenerado }}
            </p>
          </div>

          <div class="space-y-3">
            <Boton @click="abrirPDFModal" variante="secundario" tamano="grande" class="w-full">
              Generar PDF
            </Boton>
            <Boton @click="cerrarSuccessModal" variante="primario" tamano="grande" class="w-full">
              Cerrar
            </Boton>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de generación de PDF -->
    <div v-if="showPDFModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-blanco rounded-lg shadow-lg p-6 w-full max-w-sm">
        <div class="text-center">
          <div class="text-4xl mb-4">📄</div>
          <h3 class="text-xl font-semibold mb-2 font-titulo text-guinda-100">Generar PDF</h3>
          <p class="text-gris-80 mb-6 font-contenido">
            ¿Deseas generar y descargar el PDF con los detalles de tu solicitud?
          </p>
          <div class="space-y-3">
            <Boton @click="descargarPDF" variante="primario" tamano="grande" class="w-full">
              Sí, descargar PDF
            </Boton>
            <Boton @click="cerrarPDFModal" variante="terciario" tamano="grande" class="w-full">
              Cancelar
            </Boton>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de error -->
    <div v-if="showErrorModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-blanco rounded-lg shadow-lg p-6 w-full max-w-sm">
        <div class="text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2 font-titulo text-rojo-100">Error</h3>
          <div class="text-gris-80 mb-6 font-contenido text-left" v-html="errorMessage"></div>
          <Boton @click="cerrarErrorModal" variante="terciario" tamano="grande" class="w-full">
            Aceptar
          </Boton>
        </div>
      </div>
    </div>
  </main>
  <Footer class="mt-auto" />
</template>

<style scoped>
/* Formulario */
form {
  background: var(--color-blanco);
  border-radius: var(--border-radius-md);
  padding: var(--espacio-4);
  border: 1px solid var(--color-gris-40);
}

/* Secciones */
section {
  background: var(--color-blanco);
  padding: var(--espacio-6);
  border-radius: var(--border-radius-md);
  margin-bottom: var(--espacio-6);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border-left: 4px solid var(--color-guinda-100);
}

/* Títulos de sección */
h2 {
  font-family: var(--font-titulo);
  color: var(--color-guinda-100);
  font-size: var(--titulo-3-size);
  margin-bottom: var(--espacio-4);
}

/* Inputs y selects */
input,
select,
textarea {
  background: var(--color-blanco);
  border: 1px solid var(--color-gris-40);
  font-family: var(--font-contenido);
  font-size: var(--cuerpo-2-size);
  padding: var(--espacio-3);
  border-radius: var(--border-radius-md);
  width: 100%;
  box-sizing: border-box;
}

input:focus,
select:focus,
textarea:focus {
  border-color: var(--color-guinda-100);
  outline: none;
  box-shadow: 0 0 0 2px rgba(157, 33, 72, 0.2);
}

input.error,
select.error,
textarea.error {
  border-color: var(--color-rojo-100);
}

/* Select con flecha personalizada */
select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239d2148' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 1rem center;
  background-repeat: no-repeat;
  background-size: 1em;
  padding-right: 2.5rem;
}

/* Mensajes de error */
.text-rojo-100 {
  color: var(--color-rojo-100);
}

/* Modales */
.modal {
  border-radius: var(--border-radius-md);
  padding: var(--espacio-6);
  background: var(--color-blanco);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Responsive */
@media (max-width: 768px) {
  form {
    padding: var(--espacio-3);
  }

  section {
    padding: var(--espacio-4);
  }

  .grid-cols-2 {
    grid-template-columns: 1fr;
  }
}

.text-left ul {
  padding-left: 1rem;
}
</style>