  import { defineStore } from "pinia";
  import { ref } from "vue";
  import api from "@/services/api/axios";
  import { useRouter } from "vue-router";

  // Función segura para parsear JSON
  function parseJSONSafely(jsonString, fallback) {
    try {
      return jsonString ? JSON.parse(jsonString) : fallback;
    } catch (e) {
      console.warn("Error parsing JSON from localStorage:", e);
      return fallback;
    }
  }

  export const useAuthStore = defineStore("auth", () => {
    const token = ref(localStorage.getItem("token"));
    const user = ref(parseJSONSafely(localStorage.getItem("user"), null));
    const persona = ref(parseJSONSafely(localStorage.getItem("persona"), null));
    const router = useRouter();

    const login = async ({ usuario, cve }) => {
      try {
        console.log("Intentando login...");
        const { data } = await api.post("auth/login", { usuario, cve });
        console.log("Respuesta recibida:", data);

        if (!data.token || !data.user || !data.persona) {
          throw new Error("Datos incompletos en la respuesta");
        }

        token.value = data.token;
        user.value = data.user;
        persona.value = data.persona;

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("persona", JSON.stringify(data.persona));

        await router.push(router.currentRoute.value.query.returnTo || "/");
        return true;
      } catch (error) {
        console.error("Error:", error.response?.data?.error || error.message);
        logout();
        throw error;
      }
    };

    const logout = () => {
      token.value = null;
      user.value = null;
      persona.value = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("persona");
      router.push("/inicio-sesion");
    };

    const checkAuth = () => !!token.value;

    return { token, user, persona, login, logout, checkAuth };
  });