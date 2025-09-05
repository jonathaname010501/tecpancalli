import { defineStore } from "pinia";
import api from "@/services/api/axios";

export const useAlmacenamientoPersonal = defineStore("almacenamientoPersonal", {
  state: () => ({
    listaDeArchivos: [],
    cargando: false,
    error: null,
  }),

  actions: {
    async cargarArchivos() {
      this.cargando = true;
      this.error = null;
      try {
        const respuesta = await api.get("/archivos");
        this.listaDeArchivos = respuesta.data;
      } catch (error) {
        this.error =
          error.response?.data?.mensaje ||
          "No se pudieron cargar los archivos.";
        console.error("Error al cargar archivos:", error);
      } finally {
        this.cargando = false;
      }
    },

    async subirArchivo(archivo, etiquetas = []) {
      this.cargando = true;
      this.error = null;

      const datosFormulario = new FormData();
      datosFormulario.append("archivo", archivo);
      etiquetas.forEach((id) => {
        datosFormulario.append("etiquetas[]", id);
      });

      try {
        const respuesta = await api.post("/archivos/subir", datosFormulario, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        this.listaDeArchivos.push(respuesta.data);
      } catch (error) {
        this.error =
          error.response?.data?.mensaje || "Error al subir el archivo.";
        console.error("Error al subir:", error);
      } finally {
        this.cargando = false;
      }
    },

    async eliminarArchivo(id) {
      this.error = null;
      try {
        await api.delete(`/archivos/${id}`);
        this.listaDeArchivos = this.listaDeArchivos.filter(
          (arch) => arch.id !== id
        );
      } catch (error) {
        this.error = "No se pudo eliminar el archivo.";
        console.error("Error al eliminar:", error);
      }
    },

    async renombrarArchivo(id, nuevoNombre) {
      const archivo = this.listaDeArchivos.find((a) => a.id === id);
      if (archivo) {
        archivo.nombre = nuevoNombre;
      }
    },

    async actualizarEtiquetas(id, etiquetas) {
      this.error = null;
      try {
        const respuesta = await api.put(`/archivos/${id}/etiquetas`, {
          etiquetas,
        });
        const archivo = this.listaDeArchivos.find((a) => a.id === id);
        if (archivo) {
          archivo.etiquetas = respuesta.data.etiquetas;
        }
      } catch (error) {
        this.error = "No se pudieron actualizar las etiquetas.";
        console.error("Error al actualizar etiquetas:", error);
      }
    },

    async cargarTodosLosArchivos() {
      this.cargando = true;
      this.error = null;
      try {
        const respuesta = await api.get("/archivos/todos");
        this.listaDeArchivos = respuesta.data;
      } catch (error) {
        this.error =
          error.response?.data?.mensaje ||
          "No se pudieron cargar los archivos.";
        console.error("Error al cargar todos los archivos:", error);
      } finally {
        this.cargando = false;
      }
    },

    // ✅ Nueva función de descarga
    async descargarArchivo(arch) {
      this.error = null;
      try {
        const respuesta = await api.get(`/archivos/${arch.id}`, {
          responseType: 'blob'
        });

        // Crear y descargar el archivo
        const url = window.URL.createObjectURL(new Blob([respuesta.data]));
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.setAttribute("download", arch.nombre);
        document.body.appendChild(enlace);
        enlace.click();
        document.body.removeChild(enlace);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        this.error = "No se pudo descargar el archivo.";
        console.error("Error al descargar:", error);
      }
    }
  },

  getters: {
    imagenes: (estado) =>
      estado.listaDeArchivos.filter((arch) =>
        arch.tipoMime.startsWith("image/")
      ),
    documentosPDF: (estado) =>
      estado.listaDeArchivos.filter(
        (arch) => arch.tipoMime === "application/pdf"
      ),
    archivosPorEtiqueta: (estado) => (idEtiqueta) => {
      return estado.listaDeArchivos.filter(
        (arch) =>
          Array.isArray(arch.etiquetas) &&
          arch.etiquetas.includes(Number(idEtiqueta))
      );
    },
    cantidadTotal: (estado) => estado.listaDeArchivos.length,
  },
});