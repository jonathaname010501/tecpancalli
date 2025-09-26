// stores/solicitud.js
import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useSolicitudStore = defineStore("solicitud", () => {
  // Estados existentes (para guardar)
  const loading = ref(false);
  const error = ref(null);
  const success = ref(false);
  
  // ✅ Nuevos estados para lista y detalle
  const listaSolicitudes = ref([]);
  const detalleSolicitud = ref(null);
  const loadingLista = ref(false);
  const loadingDetalle = ref(false);
  const errorLista = ref(null);
  const errorDetalle = ref(null);

  const authStore = useAuthStore();

  // Método existente: guardar solicitud
  const guardarSolicitud = async (formData) => {
    try {
      loading.value = true;
      error.value = null;
      success.value = false;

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

  // ✅ Nuevo método: cargar lista de solicitudes
  const cargarListaSolicitudes = async () => {
    try {
      loadingLista.value = true;
      errorLista.value = null;
      
      const response = await api.get("/solicitud/lista");
      listaSolicitudes.value = response.data.data || [];
    } catch (err) {
      errorLista.value = err.message || "Error al cargar las solicitudes";
      console.error("Error en cargarListaSolicitudes:", err);
      throw err;
    } finally {
      loadingLista.value = false;
    }
  };

  // ✅ Nuevo método: cargar detalle de solicitud
  const cargarDetalleSolicitud = async (folio) => {
    try {
      loadingDetalle.value = true;
      errorDetalle.value = null;
      
      const response = await api.get(`/solicitud/${folio}`);
      detalleSolicitud.value = response.data.data || null;
    } catch (err) {
      errorDetalle.value = err.message || "Error al cargar el detalle";
      console.error("Error en cargarDetalleSolicitud:", err);
      throw err;
    } finally {
      loadingDetalle.value = false;
    }
  };

  // Limpiar estado
  const limpiarEstado = () => {
    loading.value = false;
    error.value = null;
    success.value = false;
  };

  // ✅ Nuevo método: limpiar estados de lista/detalle
  const limpiarEstadosConsulta = () => {
    listaSolicitudes.value = [];
    detalleSolicitud.value = null;
    errorLista.value = null;
    errorDetalle.value = null;
  };

  return {
    // Estados existentes (guardar)
    loading,
    error,
    success,
    
    // ✅ Nuevos estados (lista/detalle)
    listaSolicitudes,
    detalleSolicitud,
    loadingLista,
    loadingDetalle,
    errorLista,
    errorDetalle,

    // Métodos existentes
    guardarSolicitud,
    
    // ✅ Nuevos métodos
    cargarListaSolicitudes,
    cargarDetalleSolicitud,
    
    // Métodos de utilidad
    limpiarEstado,
    limpiarEstadosConsulta
  };
});