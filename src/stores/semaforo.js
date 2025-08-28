// src/stores/semaforo.js
import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useSemaforoStore = defineStore("semaforo", () => {
  const escuelas = ref([]);
  const loading = ref(false);
  const error = ref(null);

  const esHoy = (dateStr) => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const localDate = date.toISOString().split('T')[0];
  const today = new Date().toISOString().split('T')[0];
  return localDate === today;
};

  const cargarDatosSemaforo = async () => {
    try {
      loading.value = true;
      error.value = null;
      escuelas.value = [];

      const authStore = useAuthStore();
      if (!authStore.token) {
        throw new Error("No hay token de autenticación");
      }

      const response = await api.get("/auxesc/reportes/semaforo", {
        headers: {
          Authorization: `Bearer ${authStore.token}`,
        },
      });

      const data = response.data;

      const escuelasArray = Object.values(data).map(item => ({
        id_casa: item.id,
        nombre: item.nombre_escuela,
        persona: item.persona,
        reporto_llegada: esHoy(item.ultima_llegada),
        reporto_termino: esHoy(item.ultimo_termino),
        ultima_llegada: item.ultima_llegada,
        ultimo_termino: item.ultimo_termino,
      }));

      escuelas.value = escuelasArray;
    } catch (err) {
      error.value = err.message || "No se pudieron cargar los datos del semáforo.";
      console.error("Error en cargarDatosSemaforo:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const reset = () => {
    escuelas.value = [];
    error.value = null;
  };

  return {
    escuelas,
    loading,
    error,
    cargarDatosSemaforo,
    reset,
  };
});