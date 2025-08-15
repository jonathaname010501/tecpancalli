import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/services/api/axios';
import { useRouter } from 'vue-router';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token'));
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));
  const router = useRouter();

  const login = async ({ usuario, cve }) => {
    try {
      console.log("Intentando login...");
    const { data } = await api.post('auth/login', { usuario, cve });
    console.log("Respuesta recibida:", data);

      if (!data.token || !data.user) {
        throw new Error('Credenciales incorrectas');
      }

      token.value = data.token;
      user.value = data.user;
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      await router.push(router.currentRoute.value.query.returnTo || '/');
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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/inicio-sesion');
  };

  const checkAuth = () => !!token.value;
  

  return { token, user, login, logout, checkAuth };
});

