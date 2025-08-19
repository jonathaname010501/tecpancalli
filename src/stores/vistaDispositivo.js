// stores/device.js
import { defineStore } from 'pinia';
import { ref, onMounted, onBeforeUnmount } from 'vue';

export const useDeviceStore = defineStore('device', () => {
  const deviceType = ref('mobile'); // mobile | tablet | desktop
  const isDarkMode = ref(false);

  const updateDevice = () => {
    const width = window.innerWidth;
    if (width < 768) deviceType.value = 'mobile';
    else if (width < 1024) deviceType.value = 'tablet';
    else deviceType.value = 'desktop';
  };

  const checkDarkMode = (e) => {
    isDarkMode.value = e?.matches ?? window.matchMedia('(prefers-color-scheme: dark)').matches;
  };

  const setupListeners = () => {
    updateDevice();
    checkDarkMode();

    window.addEventListener('resize', updateDevice);
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    darkModeQuery.addEventListener('change', checkDarkMode);

    return () => {
      window.removeEventListener('resize', updateDevice);
      darkModeQuery.removeEventListener('change', checkDarkMode);
    };
  };

  onMounted(() => {
    const cleanup = setupListeners();
    onBeforeUnmount(cleanup);
  });

  return { deviceType, isDarkMode };
});