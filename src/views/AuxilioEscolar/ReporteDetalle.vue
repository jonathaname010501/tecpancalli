<!-- src/views/AuxilioEscolar/ReporteDetalle.vue -->
<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useReporteDetalleStore } from "@/stores/detalles";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";
import GeoLocalizacion from "@/components/GeoLocalizacion.vue";
import catGestiones from "@/assets/data/cat_gestiones.json";
import catIncidencias from "@/assets/data/cat_incidencias.json";
import comunicaciones from "@/assets/data/comunicaciones.json";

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
          <div v-if="route.params.tipo === 'llegada'" class="space-y-6">
            <!-- Información básica -->
            <div class="bg-verde-5 p-4 rounded-lg border border-verde-100">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block cuerpo-2 text-verde-800">Escuela</label>
                  <p class="titulo-2 text-verde-900">
                    {{ store.detalle.escuela }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-verde-800"
                    >Orientador</label
                  >
                  <p class="titulo-2 text-verde-900">
                    {{ store.detalle.persona }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-verde-800">Fecha</label>
                  <p class="titulo-2 text-verde-900">
                    {{
                      new Date(store.detalle.fecha).toLocaleDateString(
                        "es-ES",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )
                    }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-verde-800"
                    >Hora de recepción</label
                  >
                  <p class="titulo-2 text-verde-900">
                    {{ store.detalle.hora }}
                  </p>
                </div>
              </div>
            </div>

            <!-- ¿Tuvo clases? -->
            <div class="bg-blanco p-4 rounded-lg border border-gris-20">
              <label class="block cuerpo-2 text-gris-100">¿Tuvo clases?</label>
              <p class="titulo-2 text-guinda-100">
                {{ store.detalle.clases ? "Sí" : "No" }}
              </p>
            </div>

            <!-- Mapa -->
            <div v-if="store.detalle.latitud && store.detalle.longitud">
              <h3 class="cuerpo-1 text-gris-100 font-medium mb-3">Ubicación</h3>
              <GeoLocalizacion
                :lat="parseFloat(store.detalle.latitud)"
                :lng="parseFloat(store.detalle.longitud)"
                modo="visualizacion"
              />
            </div>
          </div>

          <!-- Término -->
          <div v-else-if="route.params.tipo === 'termino'" class="space-y-6">
            <!-- Información básica -->
            <div class="bg-rojo-5 p-4 rounded-lg border border-rojo-100">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block cuerpo-2 text-rojo-800">Escuela</label>
                  <p class="titulo-2 text-rojo-900">
                    {{ store.detalle.escuela }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-rojo-800">Orientador</label>
                  <p class="titulo-2 text-rojo-900">
                    {{ store.detalle.persona }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-rojo-800">Fecha</label>
                  <p class="titulo-2 text-rojo-900">
                    {{
                      new Date(store.detalle.fecha).toLocaleDateString(
                        "es-ES",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )
                    }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-rojo-800"
                    >Hora de recepción</label
                  >
                  <p class="titulo-2 text-rojo-900">{{ store.detalle.hora }}</p>
                </div>
              </div>
            </div>

            <!-- Mapa - AGREGADO PARA TÉRMINO -->
            <div v-if="store.detalle.latitud && store.detalle.longitud">
              <h3 class="cuerpo-1 text-gris-100 font-medium mb-3">Ubicación</h3>
              <GeoLocalizacion
                :lat="parseFloat(store.detalle.latitud)"
                :lng="parseFloat(store.detalle.longitud)"
                modo="visualizacion"
              />
            </div>

            <!-- Gestiones Urbanas -->
            <div
              v-if="
                store.detalle.gestiones && store.detalle.gestiones.length > 0
              "
            >
              <h3 class="cuerpo-1 text-gris-100 font-medium mb-3">
                Gestiones Urbanas
              </h3>
              <div class="space-y-3">
                <div
                  v-for="g in store.detalle.gestiones"
                  :key="g.id_cat_gestion_urbana"
                  class="p-3 bg-blanco border border-gris-20 rounded shadow-sm"
                >
                  <p class="cuerpo-1 text-guinda-100 font-medium">
                    {{ catGestiones[g.id_cat_gestion_urbana] }}
                  </p>
                  <p class="cuerpo-2 text-gris-80 mt-1">
                    Folio SUAC:
                    <span class="font-mono">{{ g.folio_suac }}</span>
                  </p>
                </div>
              </div>
            </div>

            <!-- Incidencias -->
            <div
              v-if="
                store.detalle.incidencias &&
                store.detalle.incidencias.length > 0
              "
            >
              <h3 class="cuerpo-1 text-gris-100 font-medium mb-3">
                Incidencias
              </h3>
              <div class="space-y-3">
                <div
                  v-for="i in store.detalle.incidencias"
                  :key="i.id_cat_incidencia"
                  class="p-3 bg-blanco border border-gris-20 rounded shadow-sm"
                >
                  <p class="cuerpo-1 text-guinda-100 font-medium">
                    {{ catIncidencias[i.id_cat_incidencia] }}
                  </p>
                  <p class="cuerpo-2 text-gris-80 mt-1">
                    {{ i.comentario }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Comunicaciones -->
            <div
              v-if="
                store.detalle.comunicaciones &&
                store.detalle.comunicaciones.length > 0
              "
            >
              <h3 class="cuerpo-1 text-gris-100 font-medium mb-3">
                Comunicaciones reportadas
              </h3>
              <ul class="space-y-2">
                <li
                  v-for="c in store.detalle.comunicaciones"
                  :key="c.id_cat_comunicacion"
                  class="p-3 bg-blanco border border-gris-20 rounded shadow-sm cuerpo-1 text-gris-100"
                >
                  {{ comunicaciones[c.id_cat_comunicacion] }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Extraordinario -->
          <div
            v-else-if="route.params.tipo === 'extraordinario'"
            class="space-y-6"
          >
            <!-- Información básica -->
            <div class="bg-morado-5 p-4 rounded-lg border border-morado-100">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block cuerpo-2 text-morado-800">Escuela</label>
                  <p class="titulo-2 text-morado-900">
                    {{ store.detalle.escuela }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-morado-800"
                    >Orientador</label
                  >
                  <p class="titulo-2 text-morado-900">
                    {{ store.detalle.persona }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-morado-800">Fecha</label>
                  <p class="titulo-2 text-morado-900">
                    {{
                      new Date(store.detalle.fecha).toLocaleDateString(
                        "es-ES",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )
                    }}
                  </p>
                </div>
                <div>
                  <label class="block cuerpo-2 text-morado-800"
                    >Hora de recepción</label
                  >
                  <p class="titulo-2 text-morado-900">
                    {{ store.detalle.hora }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Gestiones Urbanas -->
            <div
              v-if="
                store.detalle.gestiones && store.detalle.gestiones.length > 0
              "
            >
              <h3 class="cuerpo-1 text-gris-100 font-medium mb-3">
                Gestiones Urbanas
              </h3>
              <div class="space-y-3">
                <div
                  v-for="g in store.detalle.gestiones"
                  :key="g.id_cat_gestion_urbana"
                  class="p-3 bg-blanco border border-gris-20 rounded shadow-sm"
                >
                  <p class="cuerpo-1 text-guinda-100 font-medium">
                    {{ catGestiones[g.id_cat_gestion_urbana] }}
                  </p>
                  <p class="cuerpo-2 text-gris-80 mt-1">
                    Folio SUAC:
                    <span class="font-mono">{{ g.folio_suac }}</span>
                  </p>
                </div>
              </div>
            </div>

            <!-- Incidencias -->
            <div
              v-if="
                store.detalle.incidencias &&
                store.detalle.incidencias.length > 0
              "
            >
              <h3 class="cuerpo-1 text-gris-100 font-medium mb-3">
                Incidencias
              </h3>
              <div class="space-y-3">
                <div
                  v-for="i in store.detalle.incidencias"
                  :key="i.id_cat_incidencia"
                  class="p-3 bg-blanco border border-gris-20 rounded shadow-sm"
                >
                  <p class="cuerpo-1 text-guinda-100 font-medium">
                    {{ catIncidencias[i.id_cat_incidencia] }}
                  </p>
                  <p class="cuerpo-2 text-gris-80 mt-1">
                    {{ i.comentario }}
                  </p>
                </div>
              </div>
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

<style>
/* ===== LLEGADA (Verde) ===== */
.bg-verde-5 {
  background-color: var(--color-verde-50); /* #b8e6cb */
}
.border-verde-100 {
  border-color: var(--color-verde-100); /* #027a35 */
}
.text-verde-800 {
  color: var(--color-verde-100); /* #027a35 */
}
.text-verde-900 {
  color: var(--color-verde-100); /* #027a35 */
}

/* ===== TÉRMINO (Rojo) ===== */
.bg-rojo-5 {
  background-color: var(--color-rojo-50); /* #f8b3c9 */
}
.border-rojo-100 {
  border-color: var(--color-rojo-100); /* #e5074c */
}
.text-rojo-800 {
  color: var(--color-rojo-100); /* #e5074c */
}
.text-rojo-900 {
  color: var(--color-rojo-100); /* #e5074c */
}

/* ===== EXTRAORDINARIO (Morado ya existe) ===== */
.bg-morado-5 {
  background-color: var(--color-gris-20); /* #f4f0fe */
}
.border-morado-100 {
  border-color: var(--color-guinda-100); /* #9d2148 */
}
.text-morado-800 {
  color: var(--color-guinda-100); /* #9d2148 */
}
.text-morado-900 {
  color: var(--color-guinda-100); /* #9d2148 */
}

/* ===== Comunes ===== */
.bg-blanco {
  background-color: var(--color-blanco); /* #ffffff */
}
.border-gris-20 {
  border-color: var(--color-gris-20); /* #f4f0fe */
}
.text-gris-100 {
  color: var(--color-gris-100); /* #55585a */
}
.text-gris-80 {
  color: var(--color-gris-80); /* #81878b */
}
</style>