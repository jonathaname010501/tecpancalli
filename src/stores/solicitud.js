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

  // stores/solicitud.js
const guardarSolicitud = async (formData) => {
  try {
    loading.value = true;
    error.value = null;
    success.value = false;

    // ¡Enviar FormData directamente! (sin crear otro FormData)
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