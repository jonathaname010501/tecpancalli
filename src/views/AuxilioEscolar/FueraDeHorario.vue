<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import gestiones from "@/assets/data/gestiones.json";
import incidencias from "@/assets/data/incidencias.json";
import RepeaterSUAC from "@/components/RepeaterSUAC.vue";
import Repeater from "@/components/Repeater.vue";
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
    gestionesUrbanas: null,
    incidencias: null,
    gestiones: [],
    incidentes: [],
    comunicacion: [],
    ubicacion: null,
    horaTermino: ""
  };
};

// Confirmar registro
const confirmar = async () => {
  try {
    const formData = llegadaStore.formDataTermino;

    if (formData.gestionesUrbanas === null) {
      alert("Por favor indica si hubo gestiones urbanas.");
      return;
    }

    if (formData.incidencias === null) {
      alert("Por favor indica si hubo incidencias.");
      return;
    }

    // Validación: al menos una gestión o incidencia debe estar marcada como "sí"
    if (formData.gestionesUrbanas === "false" && formData.incidencias === "false") {
      alert("Debes indicar al menos una gestión urbana o una incidencia.");
      return;
    }

    // Validaciones para gestiones urbanas (usando las mismas reglas que término)
    if (formData.gestionesUrbanas === "true") {
      if (!formData.gestiones || formData.gestiones.length === 0) {
        alert("Debes agregar al menos una gestión urbana.");
        return;
      }

      // Validar que cada gestión tenga datos completos (mismas reglas que término)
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
        return false;
      });

      if (gestionesInvalidas) {
        alert(
          "Todas las gestiones con folio SUAC deben tener un folio válido (formato: SUAC-<1 a 16 dígitos>)."
        );
        return;
      }
    }

    // Validaciones para incidencias (usando las mismas reglas que término)
    if (formData.incidencias === "true") {
      if (!formData.incidentes || formData.incidentes.length === 0) {
        alert("Debes agregar al menos una incidencia.");
        return;
      }

      // Validar que cada incidencia tenga tipo y descripción (mismas reglas que término)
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

    await llegadaStore.registrarFueraDeHorario();

    alert("✅ Reporte fuera de horario registrado");
    router.push("/");
  } catch (error) {
    console.error("Error al registrar:", error);
    alert(error.message || "Error al registrar el reporte.");
  }
};

// Verificar estado al montar
onMounted(async () => {
  try {
    // Resetear el formulario cada vez que se carga la página
    resetForm();

    if (!userStore.id_escuela) {
      await userStore.fetchSchoolData();
    }

    const id_persona = authStore.persona?.id_persona;
    const id_escuela = userStore.id_escuela;

    if (!id_persona) {
      throw new Error("No se encontró id_persona");
    }

    if (!id_escuela) {
      alert("No tienes escuela asignada.");
      return router.push("/");
    }
  } catch (err) {
    console.error("Error:", err);
    alert("Error al cargar datos.");
    router.push("/");
  }
});
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 max-w-2xl py-8">
      <div class="text-center mb-8 md:mb-12">
        <h1 class="titulo-1 text-guinda-100 mb-4">Fuera de Horario</h1>
        <p class="cuerpo-2 text-gris-80 mb-5">
          Registra Gestiones Urbanas o Incidencias que ocurrieron fuera de tu jornada.
        </p>
        <p class="cuerpo-1 text-rojo-100">
          Recuerda que este reporte NO sustituye los reportes de tu jornada.
        </p>
      </div>

      <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
        <!-- Gestiones urbanas -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Gestiones urbanas</p>
          <p class="cuerpo-2 text-gris-80">
            Recuerda capturar correctamente el folio SUAC o tus comentarios.
          </p>
          <div
            v-for="option in options"
            :key="option.value"
            class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
          >
            <label class="flex items-center espacio-8 cursor-pointer">
              <input
                type="radio"
                v-model="llegadaStore.formDataTermino.gestionesUrbanas"
                :value="option.value"
                class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
              />
              <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
            </label>
          </div>
        </div>

        <RepeaterSUAC
          v-if="llegadaStore.formDataTermino.gestionesUrbanas === 'true'"
          :options="gestiones"
          :allow-duplicates="true"
          v-model="llegadaStore.formDataTermino.gestiones"
        />

        <!-- Incidencias -->
        <div class="space-y-4 mb-8 mt-5">
          <p class="h2 titulo-2 text-guinda-100">Incidencias</p>
          <p class="cuerpo-2 text-gris-80">
            Incidencias que ocurrieron fuera de tu jornada.
          </p>
          <div
            v-for="option in options"
            :key="option.value"
            class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors"
          >
            <label class="flex items-center espacio-8 cursor-pointer">
              <input
                type="radio"
                v-model="llegadaStore.formDataTermino.incidencias"
                :value="option.value"
                class="form-radio h-5 w-5 text-guinda-100 focus:ring-guinda-100 border-2"
              />
              <span class="cuerpo-2 text-gris-100">{{ option.label }}</span>
            </label>
          </div>
        </div>

        <Repeater
          v-if="llegadaStore.formDataTermino.incidencias === 'true'"
          :options="incidencias"
          :allow-duplicates="false"
          v-model="llegadaStore.formDataTermino.incidentes"
        />

        <div class="text-center mt-8">
          <Boton
            variante="primario"
            tamano="grande"
            @click="confirmar"
            :loading="llegadaStore.loading"
          >
            {{ llegadaStore.loading ? 'Registrando...' : 'Confirmar Registro' }}
          </Boton>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>