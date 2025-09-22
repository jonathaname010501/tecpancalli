// stores/cedula.js
import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useCedulaStore = defineStore("cedula", () => {
  const loading = ref(false);
  const error = ref(null);
  const success = ref(false);
  
  const authStore = useAuthStore();

  // === MÉTODOS PARA CATÁLOGOS ===
  
  // Obtener catálogo de tipos de vivienda
  const getTiposVivienda = async () => {
    try {
      const response = await api.get("/catalogos/ot/tipo-vivienda");
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar catálogo de tipos de vivienda";
      console.error("Error en getTiposVivienda:", err);
      throw err;
    }
  };

  // Obtener catálogo de niveles de afectación
  const getNivelesAfectacion = async () => {
    try {
      const response = await api.get("/catalogos/ot/afectacion");
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar catálogo de niveles de afectación";
      console.error("Error en getNivelesAfectacion:", err);
      throw err;
    }
  };

  // === MÉTODOS PARA CÉDULA DE DAÑOS ===
  
  // Guardar cédula de daños (con FormData para archivos)
  const guardarCedula = async (data) => {
    try {
      loading.value = true;
      error.value = null;
      success.value = false;

      // Crear FormData para enviar archivos y datos
      const formData = new FormData();
      
      // Agregar datos de texto
      Object.keys(data).forEach(key => {
        if (key !== 'identificacion' && key !== 'fotos_adicionales') {
          formData.append(key, data[key]);
        }
      });
      
      // Agregar archivos
      if (data.identificacion) {
        formData.append('identificacion', data.identificacion);
      }
      
      if (data.fotos_adicionales && data.fotos_adicionales.length > 0) {
        data.fotos_adicionales.forEach((file, index) => {
          formData.append(`fotos_adicionales`, file);
        });
      }

      const response = await api.post("/cedula/guardar", formData, {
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
      error.value = err.message || "Error al guardar la cédula";
      console.error("Error en guardarCedula:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Obtener cédulas por usuario
  const getCedulasPorUsuario = async (id_usuario) => {
    try {
      const response = await api.get(`/cedula/usuario/${id_usuario}`);
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar cédulas";
      console.error("Error en getCedulasPorUsuario:", err);
      throw err;
    }
  };

  // Obtener cédula por ID
  const getCedulaPorId = async (id_folio) => {
    try {
      const response = await api.get(`/cedula/${id_folio}`);
      return response.data.data || null;
    } catch (err) {
      error.value = err.message || "Error al cargar la cédula";
      console.error("Error en getCedulaPorId:", err);
      throw err;
    }
  };

  // Actualizar cédula
  const actualizarCedula = async (id_folio, data) => {
    try {
      loading.value = true;
      error.value = null;
      success.value = false;

      const response = await api.put(`/cedula/${id_folio}`, data);
      
      if (response.data.success) {
        success.value = true;
        return response.data;
      } else {
        throw new Error(response.data.message || "Error al actualizar la cédula");
      }
    } catch (err) {
      error.value = err.message || "Error al actualizar la cédula";
      console.error("Error en actualizarCedula:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Eliminar cédula
  const eliminarCedula = async (id_folio) => {
    try {
      const response = await api.delete(`/cedula/${id_folio}`);
      return response.data;
    } catch (err) {
      error.value = err.message || "Error al eliminar la cédula";
      console.error("Error en eliminarCedula:", err);
      throw err;
    }
  };

  // === MÉTODOS PARA REPORTES ===
  
  // Obtener estadísticas de cédulas
  const getEstadisticas = async () => {
    try {
      const response = await api.get("/cedula/estadisticas");
      return response.data.data || {};
    } catch (err) {
      error.value = err.message || "Error al cargar estadísticas";
      console.error("Error en getEstadisticas:", err);
      throw err;
    }
  };

  // Obtener reporte por nivel de afectación
  const getReportePorAfectacion = async () => {
    try {
      const response = await api.get("/cedula/reporte/afectacion");
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar reporte por nivel de afectación";
      console.error("Error en getReportePorAfectacion:", err);
      throw err;
    }
  };

  // Obtener reporte por casa de gobierno
  const getReportePorCasa = async () => {
    try {
      const response = await api.get("/cedula/reporte/casa");
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar reporte por casa de gobierno";
      console.error("Error en getReportePorCasa:", err);
      throw err;
    }
  };

  // === MÉTODOS DE UTILIDAD ===
  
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
    
    // Métodos de catálogos
    getTiposVivienda,
    getNivelesAfectacion,
    
    // Métodos principales
    guardarCedula,
    getCedulasPorUsuario,
    getCedulaPorId,
    actualizarCedula,
    eliminarCedula,
    
    // Métodos de reportes
    getEstadisticas,
    getReportePorAfectacion,
    getReportePorCasa,
    
    // Métodos de utilidad
    limpiarEstado
  };
});