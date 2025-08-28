// src/stores/historial.js
import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useHistorialStore = defineStore("historial", () => {
  // Estado
  const reportes = ref([]);
  const loading = ref(false);
  const error = ref(null);

  // Cargar historial con filtros
  const cargarHistorial = async ({ fecha, id_casa, tipo }) => {
    try {
      // Validación básica
      if (!fecha || !id_casa || !tipo) {
        throw new Error("Faltan parámetros: fecha, id_casa o tipo son requeridos.");
      }

      loading.value = true;
      error.value = null;
      reportes.value = [];

      const authStore = useAuthStore();
      if (!authStore.token) {
        throw new Error("No hay token de autenticación");
      }

      const payload = {
        fecha,
        casa: id_casa, // El backend espera "casa", no "id_casa"
        tipo, // "ORD" o "EXTRA"
      };

      const response = await api.post("/reportes/historial", payload, {
        headers: {
          Authorization: `Bearer ${authStore.token}`,
          "Content-Type": "application/json",
        },
      });

      // Aseguramos que siempre sea un array
      const data = Array.isArray(response.data) ? response.data : [];

      // Mapeamos los datos si es necesario (ajusta según lo que devuelva tu backend)
      const reportesMapeados = data.map((item) => ({
        id: item.id_reporte,
        fecha: item.fecha_reporte,
        id_casa: item.id_casa,
        // Puedes agregar más campos si el backend devuelve más info
      }));

      reportes.value = reportesMapeados;
    } catch (err) {
      error.value =
        err.response?.data?.message ||
        err.message ||
        "Error al cargar el historial de reportes.";
      console.error("Error en useHistorialStore.cargarHistorial:", err);
      throw err; // Para que el componente pueda manejar el error si es necesario
    } finally {
      loading.value = false;
    }
  };

  // Limpiar estado
  const reset = () => {
    reportes.value = [];
    error.value = null;
  };

  return {
    reportes,
    loading,
    error,
    cargarHistorial,
    reset,
  };
});