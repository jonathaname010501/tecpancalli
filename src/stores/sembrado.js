import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";
import casas from "@/assets/data/delegaciones.json";

export const useSembradoStore = defineStore("sembrado", () => {
  const loading = ref(false);
  const error = ref(null);
  const success = ref(false);

  const authStore = useAuthStore();
  
  // Obtener casas de gobierno del catálogo local
  const getCasas = () => {
    try {
      // Convertir el formato del JSON al formato esperado por los componentes
      return casas.map(casa => ({
        id: casa.id_casa,
        nombre: casa.nombre_completo
      }));
    } catch (err) {
      error.value = "Error al cargar catálogo de casas";
      console.error("Error en getCasas:", err);
      throw err;
    }
  };

  // === MÉTODOS PARA LISTADO SEMBRADO ===
  
  // Obtener personas sembradas en UBAs
  const getPersonasSembradasUBA = async () => {
    try {
      const response = await api.post("/sembrado/listado/uba");
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar personas sembradas en UBAs";
      console.error("Error en getPersonasSembradasUBA:", err);
      throw err;
    }
  };

  // Obtener personas sembradas en Racimos
  const getPersonasSembradasRacimo = async () => {
    try {
      const response = await api.post("/sembrado/listado/racimo");
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar personas sembradas en Racimos";
      console.error("Error en getPersonasSembradasRacimo:", err);
      throw err;
    }
  };

  // Eliminar persona sembrada en UBA
  const eliminarPersonaSembradaUBA = async (id_persona) => {
    try {
      const response = await api.post("/sembrado/listado/uba/eliminar", {
        id_persona
      });
      return response.data;
    } catch (err) {
      error.value = err.message || "Error al eliminar persona de UBA";
      console.error("Error en eliminarPersonaSembradaUBA:", err);
      throw err;
    }
  };

  // Eliminar persona sembrada en Racimo
  const eliminarPersonaSembradaRacimo = async (id_persona) => {
    try {
      const response = await api.post("/sembrado/listado/racimo/eliminar", {
        id_persona
      });
      return response.data;
    } catch (err) {
      error.value = err.message || "Error al eliminar persona de Racimo";
      console.error("Error en eliminarPersonaSembradaRacimo:", err);
      throw err;
    }
  };

  // === MÉTODOS PARA SEMBRADO DE RACIMO ===
  
  // Cargar coordinaciones por casa (Racimo)
  const getCoordinacionesRacimo = async (id_casa) => {
    try {
      const response = await api.post("/sembrado/racimo/coordinaciones", {
        id_casa
      });
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar coordinaciones";
      console.error("Error en getCoordinacionesRacimo:", err);
      throw err;
    }
  };

  // Cargar racimos por coordinación (Racimo)
  const getRacimosRacimo = async (id_coordinacion) => {
    try {
      const response = await api.post("/sembrado/racimo/racimos", {
        id_coordinacion
      });
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar racimos";
      console.error("Error en getRacimosRacimo:", err);
      throw err;
    }
  };

  // Cargar personas disponibles para racimo
  const getPersonasDisponiblesRacimo = async (id_casa) => {
    try {
      const response = await api.post("/sembrado/racimo/personas", {
        id_casa
      });
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar personas disponibles";
      console.error("Error en getPersonasDisponiblesRacimo:", err);
      throw err;
    }
  };

  // Sembrar persona en racimo
  const sembrarPersonaRacimo = async (data) => {
    try {
      loading.value = true;
      error.value = null;

      const payload = {
        id_racimo: data.id_racimo,
        id_persona: data.id_persona
      };

      const response = await api.post("/sembrado/racimo/guardar", payload);
      
      if (response.data.success) {
        success.value = true;
        return response.data;
      } else {
        throw new Error(response.data.error || "Error en el registro");
      }
    } catch (err) {
      error.value = err.message || "Error al sembrar persona";
      console.error("Error en sembrarPersonaRacimo:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // === MÉTODOS PARA SEMBRADO DE UBA ===
  
  // Cargar coordinaciones por casa (UBA)
  const getCoordinacionesUBA = async (id_casa) => {
    try {
      const response = await api.post("/sembrado/uba/coordinaciones", {
        id_casa
      });
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar coordinaciones";
      console.error("Error en getCoordinacionesUBA:", err);
      throw err;
    }
  };

  // Cargar racimos por coordinación (UBA)
  const getRacimosUBA = async (id_coordinacion) => {
    try {
      const response = await api.post("/sembrado/uba/racimos", {
        id_coordinacion
      });
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar racimos";
      console.error("Error en getRacimosUBA:", err);
      throw err;
    }
  };

  // Cargar UBAs por racimo
  const getUBAs = async (id_racimo) => {
    try {
      const response = await api.post("/sembrado/uba/ubas", {
        id_racimo
      });
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar UBAs";
      console.error("Error en getUBAs:", err);
      throw err;
    }
  };

  // Cargar personas disponibles para UBA
  const getPersonasDisponiblesUBA = async (id_alcaldia) => {
    try {
      const response = await api.post("/sembrado/uba/personas", {
        id_alcaldia
      });
      return response.data.data || [];
    } catch (err) {
      error.value = err.message || "Error al cargar personas disponibles";
      console.error("Error en getPersonasDisponiblesUBA:", err);
      throw err;
    }
  };

  // Sembrar persona en UBA
  const sembrarPersonaUBA = async (data) => {
    try {
      loading.value = true;
      error.value = null;

      const payload = {
        id_uba: data.id_uba,
        persona: data.id_persona,
        id_alcaldia: data.id_alcaldia
      };

      const response = await api.post("/sembrado/uba/guardar", payload);
      
      if (response.data.success) {
        success.value = true;
        return response.data;
      } else {
        throw new Error(response.data.error || "Error en el registro");
      }
    } catch (err) {
      error.value = err.message || "Error al sembrar persona en UBA";
      console.error("Error en sembrarPersonaUBA:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    // Estados
    loading,
    error,
    success,
    
    // Métodos para catálogos estáticos
    getCasas,
    
    // Métodos para listado sembrado
    getPersonasSembradasUBA,
    getPersonasSembradasRacimo,
    eliminarPersonaSembradaUBA,
    eliminarPersonaSembradaRacimo,
    
    // Métodos para Sembrado de Racimo
    getCoordinacionesRacimo,
    getRacimosRacimo,
    getPersonasDisponiblesRacimo,
    sembrarPersonaRacimo,
    
    // Métodos para Sembrado de UBA
    getCoordinacionesUBA,
    getRacimosUBA,
    getUBAs,
    getPersonasDisponiblesUBA,
    sembrarPersonaUBA
  };
});