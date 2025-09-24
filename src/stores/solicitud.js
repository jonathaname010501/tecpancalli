// stores/solicitud.js
import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useSolicitudStore = defineStore("solicitud", () => {
  const loading = ref(false);
  const error = ref(null);
  const success = ref(false);
  
  const authStore = useAuthStore();

  // Guardar solicitud (con FormData para archivos)
  const guardarSolicitud = async (data) => {
    try {
      loading.value = true;
      error.value = null;
      success.value = false;

      // Crear FormData
      const formData = new FormData();
      
      // Agregar datos de texto
      Object.keys(data).forEach(key => {
        if (key !== 'evidencia') {
          formData.append(key, data[key]);
        }
      });
      
      // Agregar archivos
      if (data.evidencia && data.evidencia.length > 0) {
        data.evidencia.forEach((file, index) => {
          formData.append(`evidencia`, file);
        });
      }

      const response = await api.post("/solicitud/guardar", formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        success.value = true;
        return response.data;
      } else {
        throw new Error(response.data.message || "Error en el registro");
      }
    } catch (err) {
      error.value = err.message || "Error al guardar la solicitud";
      console.error("Error en guardarSolicitud:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Limpiar estado
  const limpiarEstado = () => {
    loading.value = false;
    error.value = null;
    success.value = false;
  };

  return {
    // Estados
    loading,
    error,
    success,
    
    // Métodos principales
    guardarSolicitud,
    
    // Métodos de utilidad
    limpiarEstado
  };
});