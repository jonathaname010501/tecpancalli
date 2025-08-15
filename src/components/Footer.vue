<script setup>
import { useDeviceStore } from '@/stores/vistaDispositivo';
import { computed } from 'vue';

import logoSAPCIHorizontal from '@/assets/icons/logo-sapci-dark-horizontal-ext.svg';
import logoSAPCIVertical from '@/assets/icons/logo-sapci-dark-vertical.svg';

const device = useDeviceStore();
const logoURL = computed(() => {
  return device.deviceType === 'mobile' ? logoSAPCIVertical : logoSAPCIHorizontal;
});

</script>
<template>
  <footer class="py-4 bg-guinda-100 text-marfil px-6">
    <div class="contenedor mx-auto">
      <!-- Logo de la CDMX e iconos de redes sociales. -->
      <div class="grid grid-cols-2">
        <div>
          <img
            :src="logoURL"
            alt="CDMX"
            class="md:w-160"
          />
        </div>
        <div class="flex gap-8 justify-end my-auto">
          <a href="https://www.facebook.com/GobiernoCDMX/" target="_blank">
            <img src="../assets/icons/fb.svg" alt="Facebook" class="w-5 h-5" />
          </a>
          <a
            href="https://www.instagram.com/gobiernocdmx/?hl=es"
            target="_blank"
          >
            <img
              src="../assets/icons/instagram.svg"
              alt="Instagram"
              class="w-5 h-5"
            />
          </a>
          <a href="https://x.com/GobCDMX" target="_blank">
            <img src="../assets/icons/x.svg" alt="X/Twitter" class="w-5 h-5" />
          </a>
          <a href="https://www.tiktok.com/@sapci_cdmx?lang=es" target="_blank">
            <img
              src="../assets/icons/tiktok.svg"
              alt="TikTok"
              class="w-5 h-5"
            />
          </a>
          <a href="https://bsky.app/profile/sapci-cdmx.bsky.social" target="_blank">
            <img
              src="../assets/icons/bluesky.svg"
              alt="Bluesky"
              class="w-5 h-5"
            />
          </a>
        </div>
      </div>
      <!-- Enlaces a portales de atencion ciudadana, transparencia y opcional 1 -->
      <div class="grid md:grid-cols-5 py-5">
        <div class="cuerpo-2 font-bold inline-block">
          <a
            href="https://sapci.cdmx.gob.mx/"
            target="_blank"
            class="inline-flex items-center text-white"
          >
            <img
              src="../assets/icons/Casa.svg"
              alt="Icono de casa"
              class="w-5 h-5 ml-1 filter brightness-0 invert mr-2"
            />
            Sitio institucional
          </a>
        </div>
      </div>
      <!-- Direcciones, por defecto viene incluido la de Atencion Ciudadana. -->
      <div class="my-3 cuerpo-3">
        <span class="font-bold">Dirección:</span>
        Avenida 20 de Noviembre 195 Piso 3
        Colonia Centro, Alcaldía Cuauhtémoc C.P. 06090, Ciudad de México 
      </div>
      <!-- Politica de privacidad y terminos y condiciones -->
      <div class="grid grid-cols-4 cuerpo-3 my-3">
        <div>Politica de privacidad</div>
        <div>Terminos y condiciones</div>
      </div>
      <div class="mt-2 cuerpo-3">
        SAPCI/CTGIETyE 2025
        <span class="italic">Casas de Gobierno: Tecpancalli </span> v.1.1.0
      </div>
    </div>
  </footer>
</template>

<style>
footer {
  border-top: 0.5em solid var(--color-dorado-100);
}
</style>
