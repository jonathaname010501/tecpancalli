  // stores/auth.js
  import { defineStore } from 'pinia'
  import { ref } from 'vue'
  import api from '@/services/api/axios'

  // Variable para almacenar el router
  let routerInstance = null

  // Función para inyectar el router
  export const useAuthStore = defineStore('auth', () => {
    const token = ref(localStorage.getItem('token'))
    const user = ref(parseJSONSafely(localStorage.getItem('user'), null))
    const persona = ref(parseJSONSafely(localStorage.getItem('persona'), null))

    function parseJSONSafely(jsonString, fallback) {
      try {
        return jsonString ? JSON.parse(jsonString) : fallback
      } catch (e) {
        console.warn('Error parsing JSON from localStorage:', e)
        return fallback
      }
    }

    const login = async ({ usuario, cve }) => {
      try {
        const { data } = await api.post('auth/login', { usuario, cve })

        if (!data.token || !data.user || !data.persona) {
          throw new Error('Datos incompletos en la respuesta')
        }

        token.value = data.token
        user.value = data.user
        persona.value = data.persona

        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        localStorage.setItem('persona', JSON.stringify(data.persona))

        const returnTo = routerInstance.currentRoute.value.query.returnTo || '/'
        await routerInstance.push(returnTo)
        return true
      } catch (error) {
        console.error('Error:', error.response?.data?.error || error.message)
        logout()
        throw error
      }
    }

    const logout = () => {
      token.value = null
      user.value = null
      persona.value = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('persona')
      routerInstance.push('/inicio-sesion')
    }

    const checkAuth = () => !!token.value

    return { token, user, persona, login, logout, checkAuth }
  })

  // ✅ Función para inyectar el router
  export function setAuthRouter(router) {
    routerInstance = router
  }