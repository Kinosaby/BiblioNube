import { getDemoStore, generarObjectIdDemo, persistirDemoStore } from './demoStore.js';
import { AppError } from '../../utils/errors.js';

export const demoNonRelationalRepository = {
  // ---------------- RESEÑAS (Colección: resenas) ----------------
  async listarResenasPorLibro(libroId) {
    const store = getDemoStore();
    return store.resenas
      .filter((r) => Number(r.libro_id) === Number(libroId))
      .sort((a, b) => new Date(b.creado_en) - new Date(a.creado_en));
  },

  async listarTodasResenas() {
    const store = getDemoStore();
    return [...store.resenas].sort((a, b) => new Date(b.creado_en) - new Date(a.creado_en));
  },

  async crearResena({ libro_id, usuario_id, calificacion, comentario, etiquetas }) {
    const store = getDemoStore();
    const nueva = {
      _id: generarObjectIdDemo(),
      libro_id: Number(libro_id),
      usuario_id: Number(usuario_id),
      calificacion: Number(calificacion),
      comentario,
      etiquetas: Array.isArray(etiquetas) ? etiquetas : [],
      respuestas: [],
      creado_en: new Date().toISOString()
    };

    store.resenas.unshift(nueva);
    persistirDemoStore();
    return nueva;
  },

  async agregarRespuestaAResena(resenaId, { usuario_id, comentario }) {
    if (!/^[0-9a-fA-F]{24}$/.test(String(resenaId || ''))) {
      throw new AppError('El identificador de reseña no es un ObjectId válido.', 400, 'ID_INVALIDO');
    }

    const store = getDemoStore();
    const idx = store.resenas.findIndex((r) => String(r._id) === String(resenaId));
    if (idx === -1) {
      throw new AppError('La reseña especificada no existe.', 404, 'RESENA_NO_ENCONTRADA');
    }

    const nuevaRespuesta = {
      usuario_id: Number(usuario_id),
      comentario,
      creado_en: new Date().toISOString()
    };

    store.resenas[idx].respuestas.push(nuevaRespuesta);
    persistirDemoStore();
    return store.resenas[idx];
  },

  // ---------------- ACTIVIDAD (Colección: actividad) ----------------
  async registrarActividad({ usuario_id, tipo, detalle }) {
    const store = getDemoStore();
    const nuevoEvento = {
      _id: generarObjectIdDemo(),
      usuario_id: Number(usuario_id),
      tipo,
      detalle:
        tipo === 'busqueda'
          ? { termino: String(detalle.termino).trim() }
          : { libro_id: Number(detalle.libro_id) },
      creado_en: new Date().toISOString()
    };

    store.actividad.unshift(nuevoEvento);
    persistirDemoStore();
    return nuevoEvento;
  },

  async listarActividad(limite = 100) {
    const store = getDemoStore();
    return [...store.actividad]
      .sort((a, b) => new Date(b.creado_en) - new Date(a.creado_en))
      .slice(0, limite);
  }
};
