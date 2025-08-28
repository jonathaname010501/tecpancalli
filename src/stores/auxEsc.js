  import { defineStore } from "pinia";
  import { ref } from "vue";
  import api from "@/services/api/axios";
  import { useUserStore } from "@/stores/persona";
  import { useAuthStore } from "@/stores/auth";

  export const useLlegadaStore = defineStore("attendance", () => {
    const loading = ref(false);
    const error = ref(null);
    const success = ref(false);

    // Estados de control
    const registroLlegadaHoy = ref(false);
    const registroTerminoHoy = ref(false);
    const tuvoClases = ref(false);

    // Formulario de término
    const formDataTermino = {
      gestionesUrbanas: null,
      incidencias: null,
      gestiones: [],
      incidentes: [],
      comunicacion: [],
      ubicacion: null,
      horaTermino: "",
    };

    const userStore = useUserStore();
    const authStore = useAuthStore();

    // Verificar estado
    const verificarEstadoAsistencia = async () => {
      try {
        // ✅ Obtener IDs del authStore y userStore
        const id_persona = authStore.persona?.id_persona;
        const id_escuela = userStore.id_escuela;

        if (!id_persona || !id_escuela) {
          console.warn("Faltan id_persona o id_escuela", {
            id_persona,
            id_escuela,
          });
          return;
        }

        const response = await api.post(
          "/auxesc/estado",
          {
            id_persona,
            id_escuela,
          },
          {
            headers: {
              Authorization: `Bearer ${authStore.token}`,
            },
          }
        );

        const { llegada, termino, clases } = response.data;
        registroLlegadaHoy.value = !!llegada;
        registroTerminoHoy.value = !!termino;
        tuvoClases.value = !!clases;
      } catch (err) {
        console.error("Error en verificarEstadoAsistencia:", err);
        // No bloquea al usuario si falla la verificación
      }
    };

    // Registrar llegada
    const registrarLlegada = async (formDataLlegada) => {
      try {
        loading.value = true;
        error.value = null;

        const id_persona = authStore.persona?.id_persona;
        let id_escuela = userStore.id_escuela;

        // Asegurar id_escuela si no existe
        if (!id_escuela) {
          await userStore.fetchSchoolData();
          id_escuela = userStore.id_escuela;
        }

        if (!id_persona || !id_escuela) {
          throw new Error("No se pudieron obtener id_persona o id_escuela");
        }

        const payload = {
          id_persona,
          id_escuela,
          clases: formDataLlegada.clases,
          latitude: formDataLlegada.latitude,
          longitude: formDataLlegada.longitude,
        };

        await api.post("/auxesc/llegada", payload, {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        registroLlegadaHoy.value = true;
        tuvoClases.value = formDataLlegada.clases;
        success.value = true;
      } catch (err) {
        error.value = err.message || "Error al registrar llegada";
        console.error("Error en registrarLlegada:", err);
        throw err;
      } finally {
        loading.value = false;
      }
    };

    // Registrar término
    const registrarTermino = async () => {
      try {
        loading.value = true;
        error.value = null;

        const id_persona = authStore.persona?.id_persona;
        let id_escuela = userStore.id_escuela;

        if (!id_escuela) {
          await userStore.fetchSchoolData();
          id_escuela = userStore.id_escuela;
        }

        if (!id_persona || !id_escuela) {
          throw new Error("Faltan id_persona o id_escuela");
        }

        const data = formDataTermino;
        const hora =
          typeof data.horaTermino === "string"
            ? data.horaTermino
            : data.horaTermino?.data?.displayTime;

        if (!hora || !hora.trim()) {
          throw new Error("Falta la hora de salida");
        }

        if (!data.ubicacion) {
          throw new Error("Falta la ubicación");
        }

        if (data.gestionesUrbanas === null) {
          throw new Error("Indica si hubo gestiones urbanas");
        }

        if (data.incidencias === null) {
          throw new Error("Indica si hubo incidencias");
        }

        const payload = {
          id_persona,
          id_escuela,
          hora,
          latitude: data.ubicacion.lat,
          longitude: data.ubicacion.lng,
          tiene_gestiones_urbanas: data.gestionesUrbanas === "true", // → booleano
          tiene_incidencias: data.incidencias === "true", // → booleano
          gestiones: data.gestionesUrbanas === "true" ? data.gestiones : [],
          incidentes: data.incidencias === "true" ? data.incidentes : [], // ✅ Cambiado a "incidentes"
          comunicaciones: data.comunicacion,
        };

        await api.post("/auxesc/termino", payload, {
          headers: {
            Authorization: `Bearer ${authStore.token}`,
          },
        });

        registroTerminoHoy.value = true;
        success.value = true;
      } catch (err) {
        error.value = err.message || "Error al registrar término";
        console.error("Error en registrarTermino:", err);
        throw err;
      } finally {
        loading.value = false;
      }
    };

    // Registrar fuera de horario
    const registrarFueraDeHorario = async () => {
    try {
      loading.value = true;
      error.value = null;

      const id_persona = authStore.persona?.id_persona;
      let id_escuela = userStore.id_escuela;

      if (!id_escuela) {
        await userStore.fetchSchoolData();
        id_escuela = userStore.id_escuela;
      }

      if (!id_persona || !id_escuela) {
        throw new Error("Faltan id_persona o id_escuela");
      }

      // ✅ Accede directamente a formDataTermino
      const { gestionesUrbanas, incidencias, gestiones, incidentes } = formDataTermino;

      if (gestionesUrbanas === null) {
        throw new Error("Indica si hubo gestiones urbanas");
      }

      if (incidencias === null) {
        throw new Error("Indica si hubo incidencias");
      }

      // ✅ Asegúrate de que haya al menos una acción
      if (gestionesUrbanas === "false" && incidencias === "false") {
        throw new Error("No puedes enviar un reporte vacío. Indica si hubo gestiones o incidencias.");
      }

      const payload = {
        id_persona,
        id_escuela,
        tiene_gestiones_urbanas: gestionesUrbanas === "true",
        tiene_incidencias: incidencias === "true",
        gestiones: gestionesUrbanas === "true" ? gestiones : [],
        incidentes: incidencias === "true" ? incidentes : [],
      };

      await api.post("/auxesc/fueradehorario", payload, {
        headers: {
          Authorization: `Bearer ${authStore.token}`,
        },
      });

      success.value = true;
    } catch (err) {
      error.value = err.message || "Error al registrar reporte fuera de horario.";
      console.error("Error en registrarFueraDeHorario:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

    return {
      loading,
      error,
      success,
      registroLlegadaHoy,
      registroTerminoHoy,
      tuvoClases,
      formDataTermino,
      verificarEstadoAsistencia,
      registrarLlegada,
      registrarTermino,
      registrarFueraDeHorario
    };
  });
