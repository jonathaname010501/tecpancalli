// main.js
import { createApp } from 'vue'
import './index.css'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { setAuthRouter } from './stores/auth.js' // ✅ Importa la función
import { configure, defineRule } from 'vee-validate'
import { required } from '@vee-validate/rules'

const pinia = createPinia()
const app = createApp(App)

configure({
  validateOnInput: true,
  validateOnChange: true
})

defineRule('required', required)

// ✅ Usa los plugins
app.use(pinia)
app.use(router)

// ✅ Ahora Pinia está activa → inyecta el router
setAuthRouter(router)

// ✅ Monta la app
app.mount('#app')