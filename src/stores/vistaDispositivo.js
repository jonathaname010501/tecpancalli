// stores/device.js
import { defineStore } from 'pinia';
import { ref, onMounted, onBeforeUnmount } from 'vue';

export const useDeviceStore = defineStore('device', () => {
  const deviceType = ref('mobile');

  const updateDevice = () => {
    const width = window.innerWidth;
    deviceType.value = 
      width < 768 ? 'mobile' : 
      width >= 768 && width < 1024 ? 'tablet' : 'desktop';
  };

  onMounted(() => {
    updateDevice();
    window.addEventListener('resize', updateDevice);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('resize', updateDevice);
  });

  return { deviceType };
});