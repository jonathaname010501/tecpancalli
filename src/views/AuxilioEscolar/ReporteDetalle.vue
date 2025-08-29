<!-- src/views/AuxilioEscolar/ReporteDetalle.vue -->
<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useReporteDetalleStore } from "@/stores/detalles";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";

const route = useRoute();
const router = useRouter();
const store = useReporteDetalleStore();

const id = parseInt(route.params.id);
const tipo = route.params.tipo;

onMounted(async () => {
  try {
    await store.cargarDetalle(id, tipo);
  } catch (err) {
    console.error("Error al cargar detalle:", err);
  }
});

const regresar = () => {
  router.back();
};
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <Header variant="normal" />

    <main class="flex-grow container mx-auto px-4 py-8">
      <div class="max-w-2xl mx-auto">
        <h1 class="titulo-1 text-guinda-100 text-center mb-6">
          Detalle del Reporte
        </h1>

        <div v-if="store.loading" class="text-center py-8">
          <p class="cuerpo-2 text-gris-80">Cargando detalles...</p>
        </div>

        <div v-else-if="store.error" class="text-center py-8 text-rojo-600">
          <p>{{ store.error }}</p>
          <Boton @click="regresar" class="mt-4">Regresar</Boton>
        </div>

        <div v-else-if="!store.detalle" class="text-center py-8">
          <p class="cuerpo-2 text-gris-80">
            No se encontraron detalles para este reporte.
          </p>
          <Boton @click="regresar" class="mt-4">Regresar</Boton>
        </div>

        <div v-else class="bg-marfil border-radio-4 sombra p-6">
          <!-- Llegada -->
          <div
            v-if="route.params.tipo === 'llegada'"
            class="grid grid-cols-1 gap-4"
          >
            <div>
              <label class="block cuerpo-2 text-gris-100">Escuela</label>
              <p class="titulo-2 text-guinda-100">
                {{ store.detalle.escuela }}
              </p>
            </div>

            <div>
              <label class="block cuerpo-2 text-gris-100">Orientador</label>
              <p class="titulo-2 text-guinda-100">
                {{ store.detalle.persona }}
              </p>
            </div>

            <div>
              <label class="block cuerpo-2 text-gris-100">Fecha</label>
              <p class="titulo-2 text-guinda-100">
                {{
                  new Date(store.detalle.fecha).toLocaleDateString("es-ES", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                }}
              </p>
            </div>

            <div>
              <label class="block cuerpo-2 text-gris-100"
                >Hora de recepción</label
              >
              <p class="titulo-2 text-guinda-100">{{ store.detalle.hora }}</p>
            </div>

            <div>
              <label class="block cuerpo-2 text-gris-100">¿Tuvo clases?</label>
              <p class="titulo-2 text-guinda-100">
                {{ store.detalle.clases ? "Sí" : "No" }}
              </p>
            </div>

            <!-- Mapa -->
            <div
              v-if="store.detalle.latitud && store.detalle.longitud"
              class="mt-4"
            >
              <label class="block cuerpo-2 text-gris-100">Ubicación</label>
              <GeoLocalizacion
                :lat="parseFloat(store.detalle.latitud)"
                :lng="parseFloat(store.detalle.longitud)"
                modo="visualizacion"
                class="mt-2"
              />
            </div>
          </div>

          <!-- Término -->
          <div
            v-else-if="route.params.tipo === 'termino'"
            class="grid grid-cols-1 gap-4"
          >
            <div>
              <label class="block cuerpo-2 text-gris-100"
                >Hora de recepción</label
              >
              <p class="titulo-2 text-guinda-100">{{ store.detalle.hora }}</p>
            </div>

            <!-- Gestiones Urbanas -->
            <div
              v-if="
                store.detalle.gestiones && store.detalle.gestiones.length > 0
              "
            >
              <label class="block cuerpo-2 text-gris-100"
                >Gestiones Urbanas</label
              >
              <ul class="list-disc pl-5 mt-1">
                <li
                  v-for="g in store.detalle.gestiones"
                  :key="g.id_cat_gestion_urbana"
                  class="cuerpo-1 text-gris-100"
                >
                  Folio SUAC: {{ g.folio_suac }}
                </li>
              </ul>
            </div>

            <!-- Incidencias -->
            <div
              v-if="
                store.detalle.incidencias &&
                store.detalle.incidencias.length > 0
              "
            >
              <label class="block cuerpo-2 text-gris-100">Incidencias</label>
              <ul class="list-disc pl-5 mt-1">
                <li
                  v-for="i in store.detalle.incidencias"
                  :key="i.id_cat_incidencia"
                  class="cuerpo-1 text-gris-100"
                >
                  {{ i.comentario }}
                </li>
              </ul>
            </div>

            <!-- Comunicaciones -->
            <div
              v-if="
                store.detalle.comunicaciones &&
                store.detalle.comunicaciones.length > 0
              "
            >
              <label class="block cuerpo-2 text-gris-100">Comunicaciones</label>
              <ul class="list-disc pl-5 mt-1">
                <li
                  v-for="c in store.detalle.comunicaciones"
                  :key="c.id_cat_comunicacion"
                  class="cuerpo-1 text-gris-100"
                >
                  ID: {{ c.id_cat_comunicacion }}
                </li>
              </ul>
            </div>
          </div>

          <div class="mt-8 text-center">
            <Boton @click="regresar">Regresar</Boton>
          </div>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>
