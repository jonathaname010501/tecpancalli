import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/services/api/axios';
import { useRouter } from 'vue-router';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null);
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));
  const router = useRouter();

  const login = async (credentials) => {
    try {
      const response = await api.post('/auth.php', {
        usuario: credentials.usuario,
        cve: credentials.contrasena
      });

      if (response.data.success) {
        token.value = response.data.token;
        user.value = {
          id: response.data.user_id,
          username: credentials.usuario
        };
        
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(user.value));
        
        // Redirigir a la ruta solicitada o a la página principal
        const returnTo = router.currentRoute.value.query.returnTo || '/';
        router.push(returnTo);
        
        return true;
      }
    } catch (error) {
      console.error("Auth error:", error.response?.data || error.message);
      throw error;
    }
  };

  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.clear();
    router.push('/inicio-sesion');
  };

  // Verificar autenticación al inicializar
  const checkAuth = () => {
    return !!token.value;
  };

  return { token, user, login, logout, checkAuth };
});