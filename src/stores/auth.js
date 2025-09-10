import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api/axios";

let routerInstance = null;

export const useAuthStore = defineStore("auth", () => {
  const token = ref(null);
  const user = ref(null);
  const persona = ref(null);

  function parseJSONSafely(jsonString, fallback) {
    try {
      return jsonString ? JSON.parse(jsonString) : fallback;
    } catch (e) {
      console.warn("Error parsing JSON from localStorage:", e);
      return fallback;
    }
  }

  const initAuth = () => {
    const tokenFromStorage = localStorage.getItem("token");

    if (tokenFromStorage) {
      try {
        // Decodificar el token para verificar expiración
        const payload = JSON.parse(atob(tokenFromStorage.split(".")[1]));
        const now = Math.floor(Date.now() / 1000);

        if (payload.exp && payload.exp < now) {
          // Token expirado
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          localStorage.removeItem("persona");
          token.value = null;
          user.value = null;
          persona.value = null;
        } else {
          // Token válido
          token.value = tokenFromStorage;
          user.value = parseJSONSafely(localStorage.getItem("user"), null);
          persona.value = parseJSONSafely(
            localStorage.getItem("persona"),
            null
          );
        }
      } catch (e) {
        // Token inválido
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("persona");
        token.value = null;
        user.value = null;
        persona.value = null;
      }
    } else {
      // No hay token
      token.value = null;
      user.value = null;
      persona.value = null;
    }
  };

  const login = async ({ usuario, cve }) => {
    try {
      const { data } = await api.post("auth/login", { usuario, cve });

      if (!data.token || !data.user || !data.persona) {
        throw new Error("Datos incompletos en la respuesta");
      }

      token.value = data.token;
      user.value = data.user;
      persona.value = data.persona;

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("persona", JSON.stringify(data.persona));

      const returnTo = routerInstance.currentRoute.value.query.returnTo || "/";
      await routerInstance.push(returnTo);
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
    routerInstance.push("/inicio-sesion");
  };

  const checkAuth = () => !!token.value;

  return { token, user, persona, login, logout, checkAuth, initAuth };
});

export function setAuthRouter(router) {
  routerInstance = router;
}
