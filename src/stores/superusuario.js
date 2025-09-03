// stores/superusuario.js
import { defineStore } from "pinia";
import api from "@/services/api/axios";

export const useSuperUsuarioStore = defineStore("superUsuario", {
  state: () => ({
    listaDeArchivos: [],
    cargando: false,
    error: null,
  }),

  actions: {
    async cargarTodosLosArchivos() {
      this.cargando = true;
      this.error = null;
      try {
        const respuesta = await api.get("/superusuario/archivos");
        this.listaDeArchivos = respuesta.data.map(archivo => ({
          id: archivo.id || null,
          usuarioId: archivo.usuarioId || null,
          ruta: archivo.ruta || '',
          tipoMime: archivo.tipoMime || '',
          etiquetas: Array.isArray(archivo.etiquetas) ? archivo.etiquetas : [],
          fecha: archivo.fecha || null,
          nombre: archivo.nombre || `archivo_${archivo.id || 'unknown'}`,
          idCasa: archivo.idCasa || null,
          nombrePersona: archivo.nombrePersona || null
        }));
      } catch (error) {
        this.error = error.response?.data?.mensaje || 'No se pudieron cargar los archivos.';
        console.error('Error al cargar todos los archivos:', error);
      } finally {
        this.cargando = false;
      }
    },

    async eliminarArchivo(id) {
      this.error = null;
      try {
        await api.delete(`/superusuario/archivos/${id}`);
        this.listaDeArchivos = this.listaDeArchivos.filter(arch => arch.id !== id);
      } catch (error) {
        this.error = 'No se pudo eliminar el archivo.';
        console.error('Error al eliminar:', error);
      }
    },

    async actualizarEtiquetas(id, etiquetas) {
      this.error = null;
      try {
        const respuesta = await api.put(`/superusuario/archivos/${id}/etiquetas`, { etiquetas });
        const archivo = this.listaDeArchivos.find(a => a.id === id);
        if (archivo) {
          archivo.etiquetas = respuesta.data.etiquetas;
        }
      } catch (error) {
        this.error = 'No se pudieron actualizar las etiquetas.';
        console.error('Error al actualizar etiquetas:', error);
      }
    }
  },

  getters: {
    totalArchivos: (state) => state.listaDeArchivos.length,
    porUsuario: (state) => {
      return state.listaDeArchivos.reduce((acc, arch) => {
        const usuario = arch.nombrePersona || `ID:${arch.usuarioId}`;
        if (!acc[usuario]) acc[usuario] = [];
        acc[usuario].push(arch);
        return acc;
      }, {});
    }
  }
});