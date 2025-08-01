<template>
  <div class="not-found">
    <h1>404 - Página no encontrada</h1>
    <p>La página que buscas no existe o no tienes permiso para acceder.</p>
    <button @click="$router.push('/')">Volver al inicio</button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();
</script>