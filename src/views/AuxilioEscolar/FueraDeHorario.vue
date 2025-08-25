<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import { Field } from "vee-validate";
import gestiones from "@/assets/data/gestiones.json";
import incidencias from "@/assets/data/incidencias.json";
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

const updateGestionesSelection = (value) => {
  llegadaStore.formDataTermino.gestionesUrbanas = value; // true/false
  if (!value) {
    llegadaStore.formDataTermino.gestiones = [];
  }
};

const updateIncidenciasSelection = (value) => {
  llegadaStore.formDataTermino.incidencias = value; // true/false
  if (!value) {
    llegadaStore.formDataTermino.incidentes = [];
  }
};

// Confirmar registro de término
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

    await llegadaStore.registrarFueraDeHorario();

    alert("✅ Registro de término exitoso");
    router.push("/");
  } catch (error) {
    console.error("Error al registrar término:", error);
    alert(error.message || "No se pudo registrar el término. Intenta de nuevo.");
  }
};

// Verificar estado al montar
onMounted(async () => {
  try {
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
        <h1 class="titulo-1 text-guinda-100 mb-4">Fuera de Horario</h1>
        <p class="cuerpo-2 text-gris-80 mb-5">Registra Gestiones Urbanas o Incidencias que ocurrieron fuera de tu jornada.</p>
        <p class="cuerpo-2 text-rojo-100">Recuerda que este reporte no sustituye tus actividades.</p>
      </div>

      <div class="bg-marfil border-radio-4 sombra p-6 mb-8">
        <!-- Gestiones urbanas -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Gestiones urbanas</p>
          <p class="cuerpo-2 text-gris-80">
            Recuerda capturar correctamente el folio SUAC que hayas generado.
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
            <div class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors">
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
            v-if="llegadaStore.formDataTermino.gestionesUrbanas === 'true'"
            :options="gestiones"
            :allow-duplicates="true"
            v-model="llegadaStore.formDataTermino.gestiones"
          />
        </div>

        <!-- Incidencias -->
        <div class="space-y-4 mb-8">
          <p class="h2 titulo-2 text-guinda-100">Incidencias</p>
          <p class="cuerpo-2 text-gris-80">
            Incidencias que ocurrieron fuera de tu jornada.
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
            <div class="bg-white border-radio-4 p-4 hover:bg-gris-10 transition-colors">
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
          />
        </div>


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