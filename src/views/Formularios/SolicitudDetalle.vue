<!-- src/views/Solicitudes/SolicitudDetalle.vue -->
<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSolicitudStore } from "@/stores/solicitud";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";

const route = useRoute();
const router = useRouter();
const store = useSolicitudStore();

const folio = route.params.folio;

onMounted(async () => {
    await store.cargarDetalleSolicitud(folio);
});

const regresar = () => {
    router.push('/solicitudes');
};

// Formatear fecha y hora para mostrar
const formatearFechaHora = (fecha, hora) => {
    if (!fecha) return 'No especificada';

    const fechaObj = new Date(fecha);
    const fechaFormateada = fechaObj.toLocaleDateString('es-MX');

    if (hora) {
        return `${fechaFormateada} ${hora}`;
    }

    return fechaFormateada;
};

// Función para descargar evidencia
const descargarEvidencia = async (rutaRelativa) => {
  try {
    // Separar folio y nombre del archivo
    const partes = rutaRelativa.split('/');
    const folio = partes[0];
    const nombreArchivo = partes.slice(1).join('/');
    
    if (!folio || !nombreArchivo) {
      throw new Error('Ruta inválida');
    }

    // Construir URL correcta
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const urlCompleta = `${baseUrl}/api/solicitud/evidencia/${folio}/${encodeURIComponent(nombreArchivo)}`;
    
    // Obtener token
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Sesión expirada. Por favor, inicia sesión nuevamente.');
      return;
    }

    // Descargar con fetch
    const respuesta = await fetch(urlCompleta, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': '*/*'
      }
    });

    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        alert('Archivo no encontrado.');
        return;
      }
      if (respuesta.status === 403) {
        alert('No tienes permiso para acceder a este archivo.');
        return;
      }
      throw new Error(`Error ${respuesta.status}: ${respuesta.statusText}`);
    }

    // Procesar descarga
    const blob = await respuesta.blob();
    const urlBlob = window.URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = urlBlob;
    enlace.download = nombreArchivo.split('/').pop();
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    window.URL.revokeObjectURL(urlBlob);
  } catch (error) {
    console.error('Error al descargar evidencia:', error);
    alert('Error al descargar el archivo: ' + error.message);
  }
};
</script>

<template>
    <div class="min-h-screen flex flex-col bg-gris-10">
        <Header variante="normal" />

        <main class="flex-grow container mx-auto px-4 py-8">
            <div class="max-w-2xl mx-auto">
                <h1 class="titulo-1 text-guinda-100 text-center mb-8">
                    Detalle de la Solicitud
                </h1>
                <h2 class="titulo-2 text-center">Folio: {{ folio }}</h2>

                <div v-if="store.loadingDetalle" class="text-center py-12">
                    <div
                        class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-guinda-100 border-t-transparent">
                    </div>
                    <p class="cuerpo-2 text-gris-80 mt-4">Cargando detalle...</p>
                </div>

                <div v-else-if="store.errorDetalle" class="text-center py-8 text-rojo-100">
                    <p>{{ store.errorDetalle }}</p>
                    <Boton @click="regresar" class="mt-4">Regresar</Boton>
                </div>

                <div v-else-if="!store.detalleSolicitud" class="text-center py-8">
                    <p class="cuerpo-2 text-gris-80">
                        No se encontró la solicitud solicitada.
                    </p>
                    <Boton @click="regresar" class="mt-4">Regresar</Boton>
                </div>

                <div v-else class="space-y-6">
                    <!-- SECCIÓN 1: DATOS DEL SOLICITANTE -->
                    <section class="bg-blanco p-6 rounded-lg shadow-sm border-l-4 border-azul-100">
                        <h2 class="text-xl font-semibold text-guinda-100 mb-4 font-titulo">
                            👤 Datos del Solicitante
                        </h2>
                        <div class="space-y-4">
                            <!-- Nombres y apellidos -->
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                        Primer Apellido
                                    </label>
                                    <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                        {{ store.detalleSolicitud.primer_apellido_solicitante }}
                                    </p>
                                </div>
                                <div>
                                    <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                        Segundo Apellido
                                    </label>
                                    <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                        {{ store.detalleSolicitud.segundo_apellido_solicitante }}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                    Nombre(s)
                                </label>
                                <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                    {{ store.detalleSolicitud.nombre_solicitante }}
                                </p>
                            </div>

                            <!-- Teléfono de Contacto -->
                            <div>
                                <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                    Teléfono de Contacto
                                </label>
                                <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                    {{ store.detalleSolicitud.telefono_solicitante }}
                                </p>
                            </div>

                            <!-- Correo electrónico -->
                            <div>
                                <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                    Correo Electrónico
                                </label>
                                <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                    {{ store.detalleSolicitud.correo_electronico || 'No proporcionado' }}
                                </p>
                            </div>

                            <!-- Subtítulo Domicilio -->
                            <div class="border-t pt-4 mt-4 border-gris-40">
                                <h3 class="text-lg font-medium text-gris-100 mb-3 font-titulo">Domicilio del solicitante
                                </h3>
                                <div class="space-y-4">
                                    <div>
                                        <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                            Calle
                                        </label>
                                        <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                            {{ store.detalleSolicitud.calle_solicitante }}
                                        </p>
                                    </div>
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label
                                                class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                                Número Exterior
                                            </label>
                                            <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                                {{ store.detalleSolicitud.numero_ext_solicitante }}
                                            </p>
                                        </div>
                                        <div>
                                            <label
                                                class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                                Número Interior
                                            </label>
                                            <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                                {{ store.detalleSolicitud.numero_int_solicitante || 'No especificado' }}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                            Colonia
                                        </label>
                                        <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                            {{ store.detalleSolicitud.colonia_solicitante }}
                                        </p>
                                    </div>
                                    <div>
                                        <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                            Código Postal
                                        </label>
                                        <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                            {{ store.detalleSolicitud.codigo_postal_solicitante }}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <!-- Ubicación del Domicilio -->
                            <div class="mt-6">
                                <label class="block text-base font-medium text-gris-100 mb-3 font-contenido">
                                    Ubicación del Domicilio
                                </label>
                                <div class="bg-gris-10 p-4 rounded-md border border-azul-100">
                                    <GeoLocalizacion :lat="parseFloat(store.detalleSolicitud.latitud_solicitante)"
                                        :lng="parseFloat(store.detalleSolicitud.longitud_solicitante)"
                                        modo="visualizacion" />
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
                                <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                    Afectación / Problema Reportado
                                </label>
                                <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                    {{ store.detalleSolicitud.tipo_solicitud }}
                                </p>
                            </div>

                            <!-- Descripción -->
                            <div>
                                <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                    Descripción
                                </label>
                                <p
                                    class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido whitespace-pre-line">
                                    {{ store.detalleSolicitud.descripcion }}
                                </p>
                            </div>

                            <!-- Fecha y Hora -->
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                        Fecha y Hora del Incidente
                                    </label>
                                    <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                        {{ formatearFechaHora(store.detalleSolicitud.fecha_incidente, null) }}
                                    </p>
                                </div>
                                <div></div> <!-- Espacio vacío para mantener el grid -->
                            </div>

                            <!-- Dirección de la Solicitud -->
                            <div class="border-t pt-4 mt-4 border-gris-40">
                                <h3 class="text-lg font-medium text-gris-100 mb-3 font-titulo">Dirección de la Solicitud
                                </h3>
                                <div class="space-y-4">
                                    <div>
                                        <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                            Calle
                                        </label>
                                        <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                            {{ store.detalleSolicitud.calle_solicitud }}
                                        </p>
                                    </div>
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label
                                                class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                                Número Exterior
                                            </label>
                                            <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                                {{ store.detalleSolicitud.numero_ext_solicitud }}
                                            </p>
                                        </div>
                                        <div>
                                            <label
                                                class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                                Número Interior
                                            </label>
                                            <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                                {{ store.detalleSolicitud.numero_int_solicitud || 'No especificado' }}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                            Colonia
                                        </label>
                                        <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                            {{ store.detalleSolicitud.colonia_solicitud }}
                                        </p>
                                    </div>
                                    <div>
                                        <label class="block text-base font-medium text-gris-100 mb-2 font-contenido">
                                            Código Postal
                                        </label>
                                        <p class="w-full px-4 py-3 bg-gris-10 rounded-md text-base font-contenido">
                                            {{ store.detalleSolicitud.codigo_postal_solicitud }}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <!-- Ubicación de la Solicitud -->
                            <div class="mt-6">
                                <label class="block text-base font-medium text-gris-100 mb-3 font-contenido">
                                    Ubicación de la Solicitud
                                </label>
                                <div class="bg-gris-10 p-4 rounded-md border border-guinda-100">
                                    <GeoLocalizacion :lat="parseFloat(store.detalleSolicitud.latitud_solicitud)"
                                        :lng="parseFloat(store.detalleSolicitud.longitud_solicitud)"
                                        modo="visualizacion" />
                                </div>
                            </div>

                            <!-- Evidencia -->
                            <div class="mt-6">
                                <label class="block text-base font-medium text-gris-100 mb-3 font-contenido">
                                    Evidencia
                                </label>
                                <div class="border-2 border-dashed border-gris-40 rounded-lg p-6 bg-gris-10">
                                    <div
                                        v-if="store.detalleSolicitud.ruta_evidencias && store.detalleSolicitud.ruta_evidencias.length > 0">
                                        <div class="grid grid-cols-1 gap-3">
                                            <div v-for="(ruta, index) in store.detalleSolicitud.ruta_evidencias"
                                                :key="index" class="relative">
                                                <div
                                                    class="w-full h-24 bg-gris-20 rounded border border-gris-40 flex items-center justify-between p-3">
                                                    <div class="flex items-center">
                                                        <svg class="w-6 h-6 mr-2 text-gris-600" fill="none"
                                                            stroke="currentColor" viewBox="0 0 24 24">
                                                            <path stroke-linecap="round" stroke-linejoin="round"
                                                                stroke-width="2"
                                                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
                                                            </path>
                                                        </svg>
                                                        <span class="text-sm text-gris-600 truncate max-w-xs">
                                                            {{ ruta.split('/').pop() }}
                                                        </span>
                                                    </div>
                                                    <Boton @click="descargarEvidencia(ruta)" variante="terciario"
                                                        tamano="micro" class="whitespace-nowrap">
                                                        📥 Descargar
                                                    </Boton>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div v-else class="text-center py-8">
                                        <p class="text-gris-600">No se proporcionaron archivos de evidencia</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <!-- Botón de regreso -->
                    <div class="flex justify-center pt-4">
                        <Boton @click="regresar" variante="terciario" tamano="grande" class="w-full max-w-xs">
                            Regresar a la Lista
                        </Boton>
                    </div>
                </div>
            </div>
        </main>

        <Footer />
    </div>
</template>

<style scoped>
/* Estilos para los campos de lectura */
.bg-gris-10 {
    background-color: var(--color-gris-10);
    color: var(--color-gris-100);
}

/* Mantener el mismo estilo de secciones */
section {
    background: var(--color-blanco);
    padding: var(--espacio-6);
    border-radius: var(--border-radius-md);
    margin-bottom: var(--espacio-6);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    border-left: 4px solid var(--color-guinda-100);
}

h2 {
    font-family: var(--font-titulo);
    color: var(--color-guinda-100);
    font-size: var(--titulo-3-size);
    margin-bottom: var(--espacio-4);
}

label {
    font-family: var(--font-contenido);
    color: var(--color-gris-100);
    font-size: var(--cuerpo-2-size);
}

/* Responsive */
@media (max-width: 768px) {
    .grid-cols-2 {
        grid-template-columns: 1fr;
    }
}
</style>