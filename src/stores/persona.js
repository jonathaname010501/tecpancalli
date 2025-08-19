import { defineStore } from "pinia";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useUserStore = defineStore("user", {
  state: () => ({
    id_usuario: null,
    id_persona: null,
    nombre: "",
    pap: "",
    sap: "",
    casa: "",
    telefono: "",
    role: "",
    loading: false,
    error: null,
  }),

  actions: {
    async fetchUserData() {
      try {
        this.loading = true;
        const authStore = useAuthStore();

        if (!authStore.token) {
          throw new Error("No hay token");
        }

        const response = await api.get("/user/profile", {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        // Actualiza el estado DIRECTAMENTE con la respuesta
        this.id_usuario = response.data.id_usuario;
        this.id_persona = response.data.id_persona;
        this.nombre = response.data.nombre;
        this.pap = response.data.pap;
        this.sap = response.data.sap;
        this.casa = response.data.casa;
        this.telefono = response.data.telefono;
      } catch (error) {
        this.handleError(error);
      } finally {
        this.loading = false;
      }
    },

    async fetchModules() {
      try {
        this.loading = true;
        const authStore = useAuthStore();

        if (!authStore.token) {
          throw new Error("No hay token");
        }

        const response = await api.get("/user/modules", {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        this.id_permiso = response.data.id_permiso;
        this.forms = response.data.forms;
        this.vist = response.data.vist;
      } catch (error) {
        this.handleError(error);
      } finally {
        this.loading = false;
      }
    },
    
    async fetchSchoolData() {
      try {
        this.loading = true;
        const authStore = useAuthStore();

        if (!authStore.token) {
          throw new Error("No hay token");
        }

        const response = await api.get("/user/school", {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        this.id_escuela = response.data.id_escuela;
        this.nombre_escuela = response.data.nombre_escuela;
      } catch (error) {
        this.handleError(error);
      } finally {
        this.loading = false;
      }
    },

    handleError(error) {
      this.error = error.message;
      console.error("Error:", error);

      if (error.response?.status === 401) {
        useAuthStore().logout();
      }
    },
  },
});
