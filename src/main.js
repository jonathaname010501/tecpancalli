import { createApp } from "vue";
import "./index.css";
import App from "./App.vue";
import router from "./router";
import { createPinia } from "pinia";
import { useAuthStore, setAuthRouter } from "@/stores/auth";
import { configure, defineRule } from "vee-validate";
import { required } from "@vee-validate/rules";

const pinia = createPinia();
const app = createApp(App);

configure({
  validateOnInput: true,
  validateOnChange: true,
});

defineRule("required", required);

app.use(pinia);
const authStore = useAuthStore();
authStore.initAuth();

setAuthRouter(router);
app.use(router);
app.mount("#app");
