<script setup>
import { onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import { Field } from "vee-validate";
import gestiones from "@/assets/data/gestiones.json";
import incidencias from "@/assets/data/incidencias.json";
import comunicaciones from "@/assets/data/comunicaciones.json";
import Repeater from "@/components/Repeater.vue";
import RepeaterSUAC from "@/components/RepeaterSUAC.vue";
import VueTimepicker from "vue3-timepicker";
import "vue3-timepicker/dist/VueTimepicker.css";

import { useLlegadaStore } from "@/stores/auxEsc";
import { useUserStore } from "@/stores/persona";
import { useAuthStore } from "@/stores/auth";

const router = useRouter();
const llegadaStore = useLlegadaStore();
const userStore = useUserStore();
const authStore = useAuthStore();

// Opciones para radio buttons
const options = [
  { label: "Sí", value: "true" },
  { label: "No", value: "false" },
];

// Función para resetear el formulario
const resetForm = () => {
  llegadaStore.formDataTermino = {
    horaTermino: "",
    ubicacion: null,
    gestionesUrbanas: null,
    gestiones: [],
    incidencias: null,
    incidentes: [],
    comunicacion: []
  };
};

// Manejo de coordenadas
const handleCoords = (coords) => {
  console.log("📍 Coordenadas recibidas:", coords);
  llegadaStore.formDataTermino.ubicacion = coords;
};

const updateGestionesSelection = (value) => {
  llegadaStore.formDataTermino.gestionesUrbanas = value;
  if (!value) {
    llegadaStore.formDataTermino.gestiones = [];
  }
};

const updateIncidenciasSelection = (value) => {
  llegadaStore.formDataTermino.incidencias = value;
  if (!value) {
    llegadaStore.formDataTermino.incidentes = [];
  }
};

const toggleComunicacion = (value) => {
  const comunicacion = llegadaStore.formDataTermino.comunicacion;
  const numValue = Number(value);

  const index = comunicacion.indexOf(numValue);
  if (index === -1) {
    comunicacion.push(numValue);
  } else {
    comunicacion.splice(index, 1);
  }
};

// Confirmar registro de término con validaciones completas
const confirmar = async () => {
  try {
    const formData = llegadaStore.formDataTermino;
    const hora = formData.horaTermino;
    const horaValor = typeof hora === "string" ? hora : hora?.data?.displayTime;

    // Validación de hora
    if (!horaValor || !horaValor.trim()) {
      alert("Por favor selecciona la hora de salida.");
      return;
    }

    // Validación de ubicación
    if (!formData.ubicacion) {
      alert("No se pudo obtener tu ubicación. Inténtalo de nuevo.");
      return;
    }

    // Validación de gestiones urbanas
    if (formData.gestionesUrbanas === null) {
      alert("Por favor indica si hubo gestiones urbanas.");
      return;
    }

    // Validación de incidencias
    if (formData.incidencias === null) {
      alert("Por favor indica si hubo incidencias.");
      return;
    }

    // Validación de gestiones urbanas - CORREGIDA Y COMPLETA
    if (formData.gestionesUrbanas === "true") {
      // Validar que haya al menos una gestión
      if (!formData.gestiones || formData.gestiones.length === 0) {
        alert("Debes agregar al menos una gestión urbana.");
        return;
      }

      // Validar que cada gestión tenga datos completos
      const gestionesInvalidas = formData.gestiones.some((gestion) => {
        // Si tiene folio SUAC activo, debe tener un folio válido
        if (gestion.tieneFolioSUAC) {
          if (!gestion.descripcion) {
            return true; // Falta el folio
          }
          // Validar formato del folio SUAC (debe tener al menos 1 dígito)
          const folioRegex = /^SUAC-[0-9]{1,16}$/;
          if (!folioRegex.test(gestion.descripcion)) {
            return true; // Formato inválido
          }
        }
        // Si no tiene folio SUAC activo, está bien que no tenga descripción
        // No hay validación adicional necesaria
        return false;
      });

      if (gestionesInvalidas) {
        alert(
          "Todas las gestiones con folio SUAC deben tener un folio válido (formato: SUAC-<1 a 16 dígitos>)."
        );
        return;
      }
    }

    // Validaciones condicionales para incidencias
    if (formData.incidencias === "true") {
      // Validar que haya al menos una incidencia
      if (!formData.incidentes || formData.incidentes.length === 0) {
        alert("Debes agregar al menos una incidencia.");
        return;
      }

      // Validar que cada incidencia tenga tipo y descripción
      const incidenciasInvalidas = formData.incidentes.some((incidente) => {
        return (
          !incidente.tipo ||
          !incidente.descripcion ||
          incidente.descripcion.trim() === ""
        );
      });

      if (incidenciasInvalidas) {
        alert("Todas las incidencias deben tener un tipo y una descripción.");
        return;
      }
    }

    // Debug: Mostrar qué datos se van a enviar
    console.log("📤 Datos a enviar:", {
      gestiones: formData.gestiones,
      incidentes: formData.incidentes,
      tiene_gestiones: formData.gestionesUrbanas === "true",
      tiene_incidencias: formData.incidencias === "true"
    });

    // Si todas las validaciones pasan, registrar el término
    await llegadaStore.registrarTermino();

    alert("✅ Registro de término exitoso");
    router.push("/inicio");
  } catch (error) {
    console.error("Error al registrar término:", error);
    alert(
      error.message || "No se pudo registrar el término. Intenta de nuevo."
    );
  }
};

// Verificar estado al montar
onMounted(async () => {
  try {
    // Resetear el formulario cada vez que se carga la página
    resetForm();

    // Asegurar datos del usuario
    if (!userStore.id_escuela) {
      await userStore.fetchSchoolData();
      console.log("✅ id_escuela cargado:", userStore.id_escuela);
    }

    const id_persona = authStore.persona?.id_persona;
    const id_escuela = userStore.id_escuela;

    if (!id_persona) {
      throw new Error("No se encontró id_persona en authStore");
    }

    if (!id_escuela) {
      alert("No tienes escuela asignada.");
      return router.push("/");
    }

    // Verificar estado
    await llegadaStore.verificarEstadoAsistencia();

    // Validaciones
    if (!llegadaStore.registroLlegadaHoy) {
      alert("Primero debes registrar tu llegada.");
      return router.push("/");
    }

    if (!llegadaStore.tuvoClases) {
      alert("No hubo clases, no puedes registrar término.");
      return router.push("/");
    }

    if (llegadaStore.registroTerminoHoy) {
      alert("Ya has registrado tu término para hoy.");
      return router.push("/");
    }
  } catch (err) {
    console.error("Error al verificar estado:", err);
    alert("Error al verificar estado. Intenta de nuevo.");
    router.push("/");
  }
});
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 max-w-2xl py-8">
      <div class="text-center mb-8 md:mb-12">
        <h1 class="titulo-1 text-guinda-100 mb-4">Término</h1>
        <p class="cuerpo-2 text-gris-80">Por favor registra tu salida.</p>
      </div>

      <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
        <!-- Hora de salida -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Hora de salida</p>
          <p class="cuerpo-2 text-gris-80">
            Registra la hora en la que terminaste tu jornada.
          </p>
          <p class="cuerpo-3 text-gris-80">
            Formato 24 horas, intervalos de 10 minutos.
          </p>
          <VueTimepicker
            v-model="llegadaStore.formDataTermino.horaTermino"
            format="HH:mm"
            minute-interval="10"
          />
        </div>

        <!-- Gestiones urbanas -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Gestiones urbanas</p>
          <p class="cuerpo-2 text-gris-80">
            Recuerda capturar correctamente el folio SUAC o tus comentarios.
          </p>
          <Field
            v-for="option in options"
            :key="option.value"
            name="gestionesUrbanas"
            type="radio"
            :value="option.value"
            v-slot="{ field }"
            @change="updateGestionesSelection(option.value)"
          >
            <div
              class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
            >
              <label class="flex items-center espacio-8 cursor-pointer">
                <input
                  v-bind="field"
                  type="radio"
                  class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
                />
                <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
              </label>
            </div>
          </Field>

          <RepeaterSUAC
            v-if="llegadaStore.formDataTermino.gestionesUrbanas === 'true'"
            :options="gestiones"
            :allow-duplicates="true"
            v-model="llegadaStore.formDataTermino.gestiones"
            ref="gestionesRef"
          />
        </div>

        <!-- Incidencias -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Incidencias</p>
          <p class="cuerpo-2 text-gris-80">
            Situaciones que ocurrieron durante tu jornada.
          </p>
          <Field
            v-for="option in options"
            :key="option.value"
            name="incidencias"
            type="radio"
            :value="option.value"
            v-slot="{ field }"
            @change="updateIncidenciasSelection(option.value)"
          >
            <div
              class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
            >
              <label class="flex items-center espacio-8 cursor-pointer">
                <input
                  v-bind="field"
                  type="radio"
                  class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
                />
                <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
              </label>
            </div>
          </Field>

          <Repeater
            v-if="llegadaStore.formDataTermino.incidencias === 'true'"
            :options="incidencias"
            :allow-duplicates="false"
            v-model="llegadaStore.formDataTermino.incidentes"
            ref="incidenciasRef"
          />
        </div>

        <!-- Comunicación con la comunidad -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">
            Comunicación con la comunidad
          </p>
          <p class="cuerpo-2 text-gris-80">
            Selecciona a las personas con las que mantuviste comunicación
            durante tu jornada.
          </p>
          <div class="space-y-2">
            <div
              v-for="(label, value) in comunicaciones"
              :key="value"
              class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
            >
              <label class="flex items-center espacio-8 cursor-pointer">
                <input
                  type="checkbox"
                  :value="value"
                  :checked="
                    llegadaStore.formDataTermino.comunicacion.includes(
                      Number(value)
                    )
                  "
                  @change="toggleComunicacion(value)"
                  class="form-checkbox h-5 w-5 text-guinda-100 rounded focus:ring-guinda-100 border-2"
                />
                <span class="cuerpo-2 text-gris-100 ml-2">{{ label }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- Ubicación -->
        <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
          <h2 class="subtitulo-1 text-gris-100 mb-6">Ubicación Actual</h2>
          <GeoLocalizacion @coords-updated="handleCoords" />
        </div>

        <div class="text-center mt-8">
          <Boton
            variante="primario"
            tamano="grande"
            @click="confirmar"
            :loading="llegadaStore.loading"
          >
            {{ llegadaStore.loading ? "Registrando..." : "Confirmar Registro" }}
          </Boton>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>