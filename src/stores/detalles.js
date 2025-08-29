// src/stores/reporteDetalle.js
import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useReporteDetalleStore = defineStore("reporteDetalle", () => {
  const detalle = ref(null);
  const loading = ref(false);
  const error = ref(null);

  const cargarDetalle = async (id_reporte, tipo) => {
    try {
      loading.value = true;
      error.value = null;
      detalle.value = null;

      const authStore = useAuthStore();
      if (!authStore.token) {
        throw new Error("No hay token de autenticación");
      }

      const response = await api.post(
        "/auxesc/reportes/detalle",
        { id_reporte, tipo },
        {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      detalle.value = response.data;
    } catch (err) {
      error.value =
        err.response?.data?.message ||
        err.message ||
        "Error al cargar los detalles del reporte.";
      console.error("Error en useReporteDetalleStore.cargarDetalle:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const reset = () => {
    detalle.value = null;
    error.value = null;
  };

  return {
    detalle,
    loading,
    error,
    cargarDetalle,
    reset,
  };
});