<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/persona";
import { useSolicitudStore } from "@/stores/solicitud";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";
import Boton from "@/components/Boton.vue";

const store = useSolicitudStore();
const userStore = useUserStore();
const router = useRouter();

onMounted(async () => {
    await userStore.fetchUserData();
    if (userStore.nombre === 'SAPCID') {
        await store.cargarTodas();
    }
    else {
        await store.cargarListaSolicitudes();
    }
});

const verDetalle = (folio) => {
    router.push(`/solicitudes/${folio}`);
};
</script>

<template>
    <div class="min-h-screen flex flex-col">
        <Header variante="normal" />

        <main class="flex-grow container mx-auto px-4 py-8">
            <div class="overflow-x-auto">
                <h1 class="titulo-1 text-guinda-100 text-center mb-8">
                    Listado de Solicitudes
                </h1>
                <table class="min-w-full bg-white border border-gris-40 rounded-lg overflow-hidden">
                    <thead class="bg-gris-10">
                        <tr>
                            <th class="py-3 px-4 text-left cuerpo-2 font-medium text-gris-100">Folio</th>
                            <th class="py-3 px-4 text-left cuerpo-2 font-medium text-gris-100">Estatus</th>
                            <th class="py-3 px-4 text-left cuerpo-2 font-medium text-gris-100">Afectación</th>
                            <th class="py-3 px-4 text-left cuerpo-2 font-medium text-gris-100">Acciones</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gris-20">
                        <tr v-for="solicitud in store.listaSolicitudes" :key="solicitud.folio"
                            class="hover:bg-gris-10 transition-colors">
                            <!-- Folio -->
                            <td class="py-4 px-4 cuerpo-2 font-mono text-guinda-100 font-medium">
                                {{ solicitud.folio }}
                            </td>

                            <!-- Estatus con semáforo -->
                            <td class="py-4 px-4">
                                <div class="flex items-center gap-2">
                                    <!-- Círculo de semáforo -->
                                    <div class="w-3 h-3 rounded-full" :class="{
                                        'bg-rojo-semaforo': solicitud.id_estado === 1,
                                        'bg-amarillo-100': solicitud.id_estado === 2,
                                        'bg-verde-100': solicitud.id_estado === 3,
                                        'bg-gris-60': solicitud.id_estado > 3 || !solicitud.id_estado
                                    }"></div>
                                    <!-- Texto del estatus -->
                                    <span class="cuerpo-2 font-medium">
                                        <span v-if="solicitud.id_estado === 1">Pendiente</span>
                                        <span v-else-if="solicitud.id_estado === 2">En proceso</span>
                                        <span v-else-if="solicitud.id_estado === 3">Resuelto</span>
                                        <span v-else>Desconocido</span>
                                    </span>
                                </div>
                            </td>

                            <!-- Afectación -->
                            <td class="py-4 px-4 cuerpo-2 text-gris-800">
                                {{ solicitud.tipo_solicitud || 'No especificada' }}
                            </td>

                            <!-- Acciones -->
                            <td class="py-4 px-4">
                                <div class="flex gap-2">
                                    <Boton @click="verDetalle(solicitud.folio)" variante="secundario" tamano="pequeno">
                                        Detalles
                                    </Boton>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </main>

        <Footer />
    </div>
</template>