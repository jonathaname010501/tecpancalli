import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'PaginaPrincipal',
    component: () => import('@/views/PaginaPrincipal.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/inicio-sesion',
    name: 'InicioSesion',
    component: () => import('@/views/InicioSesion.vue'),
    meta: { requiresAuth: false, hideWhenAuth: true }
  },
  {
    path: '/auxilio-escolar/llegada',
    name: 'AuxilioEscolarLlegada',
    component: () => import('@/views/AuxilioEscolar/Llegada.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/auxilio-escolar/termino',
    name: 'AuxilioEscolarTermino',
    component: () => import('@/views/AuxilioEscolar/Termino.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/auxilio-escolar/fueradehorario',
    name: 'AuxilioFueraDeHorario',
    component: () => import('@/views/AuxilioEscolar/FueraDeHorario.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/auxilio-escolar/semaforo',
    name: 'AuxilioSemaforo',
    component: () => import('@/views/AuxilioEscolar/Semaforo.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/auxilio-escolar/historial',
    name: 'AuxilioHistorial',
    component: () => import('@/views/AuxilioEscolar/Historial.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/perfil',
    name: 'Perfil',
    component: () => import('@/views/Perfil.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NoEncontrado.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach(async (to, from, next) => { 
  const { useAuthStore } = await import('@/stores/auth')
  const authStore = useAuthStore()

  if (to.meta.requiresAuth) {
    if (authStore.token) {
      next()
    } else {
      next({
        name: 'InicioSesion',
        query: { returnTo: to.fullPath }
      })
    }
  } else if (to.meta.hideWhenAuth && authStore.token) {
    next({ name: 'PaginaPrincipal' })
  } else {
    next()
  }
})

export default router