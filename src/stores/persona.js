import { defineStore } from "pinia";
import api from "@/services/api/axios";
import { useAuthStore } from "@/stores/auth";

export const useUserStore = defineStore("user", {
  state: () => ({
    // Solo datos específicos del usuario (NO IDs duplicados)
    nombre: "",
    pap: "",
    sap: "",
    casa: "",
    telefono: "",

    id_permiso: null,
    forms: [],
    vist: [],

    id_escuela: null,
    nombre_escuela: "",

    loading: false,
    error: null,
  }),

  getters: {
    // Opcional: nombre completo
    fullName: (state) => `${state.nombre} ${state.pap} ${state.sap}`.trim(),

    // Acceso directo a IDs desde authStore
    ids: () => {
      const auth = useAuthStore();
      return {
        id_usuario: auth.user?.id_usuario || null,
        id_persona: auth.persona?.id_persona || null,
      };
    },
  },

  actions: {
    /**
     * Carga datos personales del usuario (sin IDs duplicados)
     */
    async fetchUserData() {
      const authStore = useAuthStore();
      if (!authStore.token) {
        this.handleError(new Error("No hay token"));
        return;
      }

      try {
        this.loading = true;
        this.error = null;

        const response = await api.get("/user/profile", {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        const data = response.data;

        // ❌ NO asignamos id_usuario ni id_persona
        this.nombre = data.nombre || "";
        this.pap = data.pap || "";
        this.sap = data.sap || "";
        this.casa = data.casa || "";
        this.telefono = data.telefono || "";
      } catch (error) {
        this.handleError(error);
      } finally {
        this.loading = false;
      }
    },

    /**
     * Carga los módulos y permisos
     */
    async fetchModules() {
      const authStore = useAuthStore();
      if (!authStore.token) {
        this.handleError(new Error("No hay token"));
        return;
      }

      try {
        this.loading = true;
        this.error = null;

        const response = await api.get("/user/modules", {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        const data = response.data;

        // Aquí podrías necesitar id_usuario, pero viene del authStore
        this.id_permiso = data.id_permiso || null;
        this.forms = Array.isArray(data.forms) ? data.forms : [];
        this.vist = Array.isArray(data.vist) ? data.vist : [];
      } catch (error) {
        this.handleError(error);
      } finally {
        this.loading = false;
      }
    },

    /**
     * Carga datos de la escuela (puede no existir)
     */
    async fetchSchoolData() {
      const authStore = useAuthStore();
      if (!authStore.token) {
        this.handleError(new Error("No hay token"));
        return;
      }

      try {
        this.loading = true;
        this.error = null;

        const response = await api.get("/user/school", {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        const data = response.data;

        this.id_escuela = data.id_escuela || null;
        this.nombre_escuela = data.nombre_escuela || "";
      } catch (error) {
        // Puedes manejar 404 como "no tiene escuela" si lo deseas
        if (error.response?.status !== 404) {
          this.handleError(error);
        } else {
          // Opcional: limpiar datos de escuela si no tiene
          this.id_escuela = null;
          this.nombre_escuela = "";
        }
      } finally {
        this.loading = false;
      }
    },

    /**
     * Manejo centralizado de errores
     */
    handleError(error) {
      this.error = error.message;
      console.error("Error en UserStore:", error);

      // Si el token es inválido, cierra sesión
      if (error.response?.status === 401) {
        useAuthStore().logout();
      }
    },

    /**
     * Limpia el estado al hacer logout
     */
    clear() {
      this.$reset(); // Reinicia el state a sus valores iniciales
    },
  },
});