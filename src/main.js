import { createApp } from 'vue'
import './index.css'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { configure, defineRule } from 'vee-validate'
import { required } from '@vee-validate/rules'

const app = createApp(App)
const pinia = createPinia()

configure({
  validateOnInput: true,
  validateOnChange: true,
})

defineRule('required', required)

app.use(router)
app.use(pinia)
app.mount('#app')