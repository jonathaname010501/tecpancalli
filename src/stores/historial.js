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
  const cargarHistorial = async ({ fecha, casa, tipo }) => {
    try {
      if (!fecha || !tipo) {
        throw new Error("Faltan parámetros: 'fecha' y 'tipo' son requeridos.");
      }

      loading.value = true;
      error.value = null;
      reportes.value = [];

      const authStore = useAuthStore();
      if (!authStore.token) {
        throw new Error("No hay token de autenticación");
      }
      
      const payload = { fecha, casa, tipo };

      const response = await api.post("/auxesc/reportes/historial", payload, {
        headers: {
          Authorization: `Bearer ${authStore.token}`,
          "Content-Type": "application/json",
        },
      });

      // ✅ Aseguramos que data sea array
      const data = Array.isArray(response.data) ? response.data : [];

      // ✅ Mapeo seguro, con información adicional para filtros
      const reportesMapeados = data.map((item) => ({
        id: item.id_reporte,
        fecha: item.fecha_reporte?.split("T")[0] || item.fecha_reporte,
        id_casa: item.id_casa,
        escuela: item.escuela,
        tipo: item.tipo,
        // Campos adicionales para filtros (se obtendrán del detalle si se necesitan)
        tiene_gestiones: null, // Se llenará cuando se necesite
        tiene_incidencias: null, // Se llenará cuando se necesite
        total_gestiones: 0, // Se llenará cuando se necesite
        total_incidencias: 0 // Se llenará cuando se necesite
      }));

      reportes.value = reportesMapeados;
    } catch (err) {
      // ✅ Mejor manejo del error
      error.value =
        err.response?.data?.message ||
        err.message ||
        "Error al cargar el historial de reportes.";
      console.error("Error en useHistorialStore.cargarHistorial:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Función para obtener información detallada de un reporte (para filtros)
  const obtenerDetalleReporte = async (id_reporte, tipo) => {
    try {
      const authStore = useAuthStore();
      if (!authStore.token) {
        throw new Error("No hay token de autenticación");
      }
      
      const payload = { id_reporte, tipo };

      const response = await api.post("/auxesc/reportes/detalle", payload, {
        headers: {
          Authorization: `Bearer ${authStore.token}`,
          "Content-Type": "application/json",
        },
      });

      return response.data;
    } catch (err) {
      console.error("Error al obtener detalle del reporte:", err);
      return null;
    }
  };

  const reset = () => {
    reportes.value = [];
    error.value = null;
  };

  return {
    reportes,
    loading,
    error,
    cargarHistorial,
    obtenerDetalleReporte,
    reset,
  };
});