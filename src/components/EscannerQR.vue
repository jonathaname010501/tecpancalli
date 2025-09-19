<script setup>
import { ref, onUnmounted } from "vue";
import { QrcodeStream } from "vue-qrcode-reader";

const emit = defineEmits(["codigoDetectado", "cerrar"]);

const cameraError = ref(null);
const cameraLoading = ref(false);
const scannerResultado = ref("");

// Función para dibujar el cuadro rojo
const paintOutline = (detectedCodes, ctx) => {
  for (const detectedCode of detectedCodes) {
    const [firstPoint, ...otherPoints] = detectedCode.cornerPoints;
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(firstPoint.x, firstPoint.y);
    for (const { x, y } of otherPoints) {
      ctx.lineTo(x, y);
    }
    ctx.lineTo(firstPoint.x, firstPoint.y);
    ctx.closePath();
    ctx.stroke();
  }
};

// Extraer código OT de cualquier formato
const extraerCodigoOt = (texto) => {
  if (!texto) return null;

  try {
    let textoLimpio = texto.toString().trim();

    // Si es URL, extraer la última parte
    if (textoLimpio.startsWith("http")) {
      const url = new URL(textoLimpio);
      const pathParts = url.pathname.split("/").filter((part) => part);
      if (pathParts.length > 0) {
        textoLimpio = pathParts[pathParts.length - 1];
      }
    }

    // Buscar patrón OT-xx1234
    const patron = /(?:ot[-_\s]*)?([a-z]{2})\D*(\d{4})/i;
    const match = textoLimpio.match(patron);

    if (match) {
      return {
        letras: match[1].toLowerCase(),
        numeros: match[2],
      };
    }
  } catch (error) {
    console.error("Error extrayendo código OT:", error);
  }

  return null;
};

// Manejar detección de QR - ESTA ES LA CLAVE
const onDetect = (detectedCodes) => {
  if (!detectedCodes || detectedCodes.length === 0) return;

  const firstCode = detectedCodes[0];
  const resultado = firstCode.rawValue;
  scannerResultado.value = resultado;

  console.log("✅ QR detectado:", resultado);

  const codigo = extraerCodigoOt(resultado);
  if (codigo) {
    console.log("✅ Código OT extraído:", codigo);
    emit("codigoDetectado", codigo);
    setTimeout(() => {
      emit("cerrar");
    }, 500);
  } else {
    cameraError.value = "Formato no reconocido. Buscando: OT-xx1234";
    console.warn("Formato QR no reconocido:", resultado);
  }
};

// Manejar errores de cámara
const handleCameraError = (error) => {
  console.error("Error de cámara:", error);

  if (error.name === "NotAllowedError") {
    cameraError.value = "Permiso denegado para acceder a la cámara.";
  } else if (error.name === "NotFoundError") {
    cameraError.value = "No se encontró ninguna cámara.";
  } else if (error.name === "NotReadableError") {
    cameraError.value = "La cámara está siendo usada por otra aplicación.";
  } else {
    cameraError.value = error.message || "Error al acceder a la cámara.";
  }
};

// Inicializar cámara
const handleCameraInit = async (promise) => {
  cameraLoading.value = true;
  cameraError.value = null;

  try {
    await promise;
    cameraError.value = null;
  } catch (error) {
    handleCameraError(error);
  } finally {
    cameraLoading.value = false;
  }
};

// Cerrar modal
const cerrarModal = () => {
  emit("cerrar");
};

// Limpiar al desmontar
onUnmounted(() => {
  cameraLoading.value = false;
  cameraError.value = null;
});
</script>

<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50"
  >
    <div
      class="bg-white rounded-lg shadow-lg p-0 w-full max-w-md max-h-[90vh] overflow-hidden"
    >
      <div class="p-4 border-b flex justify-between items-center">
        <h3 class="text-lg font-semibold">Escanear Código QR</h3>
        <button
          @click="cerrarModal"
          class="text-gray-500 hover:text-gray-700 text-xl font-bold"
          aria-label="Cerrar"
        >
          ×
        </button>
      </div>

      <div class="p-4">
        <div
          class="relative bg-gray-900 rounded-lg overflow-hidden aspect-square"
        >
          <QrcodeStream
            @detect="onDetect"
            @init="handleCameraInit"
            @error="handleCameraError"
            :constraints="{ facingMode: 'environment' }"
            :track="paintOutline"
            class="w-full h-full"
          >
            <div
              v-if="cameraLoading"
              class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"
            >
              <div class="text-white text-center">
                <div
                  class="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"
                ></div>
                <p>Accediendo a la cámara...</p>
              </div>
            </div>

            <div
              v-if="cameraError"
              class="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4"
            >
              <div class="text-white text-center">
                <div class="text-2xl mb-2">📷</div>
                <p class="mb-3 text-sm">{{ cameraError }}</p>
                <div class="flex gap-2 justify-center">
                  <button
                    @click="cerrarModal"
                    class="px-3 py-1.5 bg-white text-black text-sm rounded hover:bg-gray-200"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </QrcodeStream>
        </div>

        <p class="text-gray-600 text-xs mt-3 text-center">
          Enfoca la cámara hacia el código QR para escanearlo
          automáticamente.<br />
        </p>

        <div
          v-if="scannerResultado"
          class="mt-2 p-2 bg-gray-100 rounded text-xs text-gray-600 truncate"
        >
          Escaneado: {{ scannerResultado }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.aspect-square {
  aspect-ratio: 1;
}
</style>
