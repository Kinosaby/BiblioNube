import { ObjectId, Long, Int32 } from 'mongodb';
import { getMongoDb } from '../../config/mongodb.js';
import { AppError } from '../../utils/errors.js';

function normalizarDocumentoResena(doc) {
  if (!doc) return null;
  return {
    _id: String(doc._id),
    libro_id: Number(doc.libro_id),
    usuario_id: Number(doc.usuario_id),
    calificacion: Number(doc.calificacion),
    comentario: doc.comentario,
    etiquetas: Array.isArray(doc.etiquetas) ? doc.etiquetas : [],
    respuestas: Array.isArray(doc.respuestas)
      ? doc.respuestas.map((r) => ({
          usuario_id: Number(r.usuario_id),
          comentario: r.comentario,
          creado_en: r.creado_en instanceof Date ? r.creado_en.toISOString() : r.creado_en
        }))
      : [],
    creado_en: doc.creado_en instanceof Date ? doc.creado_en.toISOString() : doc.creado_en
  };
}

function normalizarDocumentoActividad(doc) {
  if (!doc) return null;
  const detalleNormalizado = { ...doc.detalle };
  if (detalleNormalizado.libro_id !== undefined) {
    detalleNormalizado.libro_id = Number(detalleNormalizado.libro_id);
  }
  return {
    _id: String(doc._id),
    usuario_id: Number(doc.usuario_id),
    tipo: doc.tipo,
    detalle: detalleNormalizado,
    creado_en: doc.creado_en instanceof Date ? doc.creado_en.toISOString() : doc.creado_en
  };
}

export const mongoNonRelationalRepository = {
  async listarResenasPorLibro(libroId) {
    const db = getMongoDb();
    const numId = Number(libroId);
    const docs = await db
      .collection('resenas')
      .find({ libro_id: { $in: [numId, Long.fromNumber(numId)] } })
      .sort({ creado_en: -1 })
      .toArray();

    return docs.map(normalizarDocumentoResena);
  },

  async listarTodasResenas() {
    const db = getMongoDb();
    const docs = await db.collection('resenas').find({}).sort({ creado_en: -1 }).toArray();
    return docs.map(normalizarDocumentoResena);
  },

  async crearResena({ libro_id, usuario_id, calificacion, comentario, etiquetas }) {
    const db = getMongoDb();
    const doc = {
      libro_id: Long.fromNumber(Number(libro_id)),
      usuario_id: Long.fromNumber(Number(usuario_id)),
      calificacion: new Int32(Number(calificacion)),
      comentario,
      etiquetas: Array.isArray(etiquetas) ? etiquetas : [],
      respuestas: [],
      creado_en: new Date()
    };

    const result = await db.collection('resenas').insertOne(doc);
    return normalizarDocumentoResena({ ...doc, _id: result.insertedId });
  },

  async agregarRespuestaAResena(resenaId, { usuario_id, comentario }) {
    const db = getMongoDb();
    let objectId;
    try {
      objectId = new ObjectId(String(resenaId));
    } catch {
      throw new AppError('El identificador de reseña no es un ObjectId válido.', 400, 'ID_INVALIDO');
    }

    const respuesta = {
      usuario_id: Long.fromNumber(Number(usuario_id)),
      comentario,
      creado_en: new Date()
    };

    const resultado = await db.collection('resenas').findOneAndUpdate(
      { _id: objectId },
      { $push: { respuestas: respuesta } },
      { returnDocument: 'after' }
    );

    const docActualizado = resultado?.value ?? resultado;
    if (!docActualizado) {
      throw new AppError('La reseña especificada no existe.', 404, 'RESENA_NO_ENCONTRADA');
    }

    return normalizarDocumentoResena(docActualizado);
  },

  async registrarActividad({ usuario_id, tipo, detalle }) {
    const db = getMongoDb();
    const detalleBson =
      tipo === 'busqueda'
        ? { termino: String(detalle.termino).trim() }
        : { libro_id: Long.fromNumber(Number(detalle.libro_id)) };

    const doc = {
      usuario_id: Long.fromNumber(Number(usuario_id)),
      tipo,
      detalle: detalleBson,
      creado_en: new Date()
    };

    const result = await db.collection('actividad').insertOne(doc);
    return normalizarDocumentoActividad({ ...doc, _id: result.insertedId });
  },

  async listarActividad(limite = 100) {
    const db = getMongoDb();
    const docs = await db
      .collection('actividad')
      .find({})
      .sort({ creado_en: -1 })
      .limit(limite)
      .toArray();

    return docs.map(normalizarDocumentoActividad);
  }
};
