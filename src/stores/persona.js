import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";
import { useRouter } from "vue-router";

export const useUserStore = defineStore("user", {
  state: () => ({
    // Datos personales
    id_persona: null,
    nombre: "",
    pap: "",
    sap: "",
    casa: "",
    telefono: "",
    role: "", // Ej: 'usuario_basico', 'coordinador', 'admin'
    nivel: 1, // Nivel jerárquico (opcional)
    customPermissions: [], // Permisos adicionales (ej: ['programaB:view'])

    // Estado de carga/error
    loading: false,
    error: null,
  }),

  actions: {
    // Llenar datos del usuario después del login
    async fetchUserData() {
      this.loading = true;
      try {
        const authStore = useAuthStore(); // Asume que tienes un authStore
        const response = await api.get("/api/user/profile", {
          headers: { Authorization: `Bearer ${authStore.token}` },
        });

        const {
          id_persona,
          nombre,
          pap,
          sap,
          casa,
          telefono,
          role,
          nivel,
          customPermissions,
        } = response.data;
        this.$patch({
          id_persona,
          nombre: nombre,
          pap,
          sap,
          casa,
          telefono,
          role,
          nivel,
          customPermissions,
        });
      } catch (error) {
        this.error = error.response?.data?.message || "Error al cargar datos";
      } finally {
        this.loading = false;
      }
    },
  },

  getters: {
    // Ejemplo: Verificar si es administrador
    isAdmin: (state) => state.role === "admin",
  },
});
