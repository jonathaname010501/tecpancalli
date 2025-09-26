import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";
const routes = [
  {
    path: "/",
    redirect: (to) => {
      const authStore = useAuthStore();
      authStore.initAuth();
      return authStore.token ? "/inicio" : "/inicio-sesion";
    },
  },
  {
    path: "/inicio",
    name: "PaginaPrincipal",
    component: () => import("@/views/PaginaPrincipal.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/inicio-sesion",
    name: "InicioSesion",
    component: () => import("@/views/InicioSesion.vue"),
    meta: { requiresAuth: false, hideWhenAuth: true },
  },
  {
    path: "/auxilio-escolar/auxescinicio",
    name: "AuxilioEscolarInicio",
    component: () =>
      import("@/views/AuxilioEscolar/ProgramaAuxilioEscolar.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/auxilio-escolar/llegada",
    name: "AuxilioEscolarLlegada",
    component: () => import("@/views/AuxilioEscolar/Llegada.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/auxilio-escolar/termino",
    name: "AuxilioEscolarTermino",
    component: () => import("@/views/AuxilioEscolar/Termino.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/auxilio-escolar/fueradehorario",
    name: "AuxilioFueraDeHorario",
    component: () => import("@/views/AuxilioEscolar/FueraDeHorario.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/auxilio-escolar/semaforo",
    name: "AuxilioSemaforo",
    component: () => import("@/views/AuxilioEscolar/Semaforo.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/auxilio-escolar/historial",
    name: "AuxilioHistorial",
    component: () => import("@/views/AuxilioEscolar/Historial.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/auxilio-escolar/historial/:id/:tipo",
    name: "ReporteDetalle",
    component: () => import("@/views/AuxilioEscolar/ReporteDetalle.vue"),
    props: true,
  },
  {
    path: "/perfil",
    name: "Perfil",
    component: () => import("@/views/Perfil.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/boveda",
    name: "BovedaDigitalUsuario",
    component: () => import("@/views/BovedaDigital/PanelUsuario.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/bovedasusuario",
    name: "BovedaDigitalSuperUsuario",
    component: () => import("@/views/BovedaDigital/PanelSUsuario.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/sembrado/sinicio",
    name: "SembradoInicio",
    component: () => import("@/views/Sembrado/SembradoInicio.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/sembrado/racimo",
    name: "SembradoRacimo",
    component: () => import("@/views/Sembrado/SRacimo.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/sembrado/uba",
    name: "SembradoUBA",
    component: () => import("@/views/Sembrado/SUba.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/sembrado/disponibles",
    name: "ListadoDisponibles",
    component: () => import("@/views/Sembrado/Disponibles.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/sembrado/listados",
    name: "Listados",
    component: () => import("@/views/Sembrado/Listados.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/operativotlaloque/cedula",
    name: "OTCedula",
    component: () => import("@/views/OperativoTlaloque/Cedula.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/formularios/general",
    name: "FormularioGeneral",
    component: () => import("@/views/Formularios/General.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: '/solicitudes',
    name: 'Lista',
    component: () => import('@/views/Formularios/Lista.vue')
  },
  {
    path: '/solicitudes/:folio',
    name: 'SolicitudDetalle',
    component: () => import('@/views/Formularios/SolicitudDetalle.vue'),
    props: true
  },
  // Ruta para manejar 404
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: () => import("@/views/NoEncontrado.vue"),
  },
];
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});
// Guardia de navegación global
router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore();
    authStore.initAuth();

    // Verificar si la ruta requiere autenticación
    if (to.meta.requiresAuth) {
        if (authStore.token) {
            next();
        } else {
            next({
                name: "InicioSesion",
                query: { returnTo: to.fullPath },
            });
        }
    }
    // Redirigir si está autenticado y trata de acceder a login/register
    else if (to.meta.hideWhenAuth && authStore.token) {
        next({ name: "PaginaPrincipal" });
    }
    // Permitir acceso a otras rutas públicas
    else {
        next();
    }
});
export default router;
