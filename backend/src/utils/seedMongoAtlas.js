import { inicializarMongoDB, getMongoDb } from '../config/mongodb.js';
import { generarDatosInicialesDemo } from '../repositories/demo/seedData.js';
import { Long, Int32 } from 'mongodb';

async function ejecutarSeedMongo() {
  const estado = await inicializarMongoDB();
  if (!estado.conectado) {
    console.error('[Seed MongoDB Atlas]: No se pudo conectar:', estado.mensaje);
    process.exit(1);
  }

  const db = getMongoDb();
  const demo = generarDatosInicialesDemo();

  const countResenas = await db.collection('resenas').countDocuments();
  if (countResenas === 0) {
    const docsResenas = demo.resenas.map((r) => ({
      libro_id: Long.fromNumber(r.libro_id),
      usuario_id: Long.fromNumber(r.usuario_id),
      calificacion: new Int32(r.calificacion),
      comentario: r.comentario,
      etiquetas: r.etiquetas,
      respuestas: r.respuestas.map((resp) => ({
        usuario_id: Long.fromNumber(resp.usuario_id),
        comentario: resp.comentario,
        creado_en: new Date(resp.creado_en)
      })),
      creado_en: new Date(r.creado_en)
    }));
    await db.collection('resenas').insertMany(docsResenas);
    console.log(`[Seed MongoDB Atlas]: Insertadas ${docsResenas.length} reseñas iniciales.`);
  } else {
    console.log(`[Seed MongoDB Atlas]: La colección resenas ya contiene ${countResenas} documentos.`);
  }

  const countActividad = await db.collection('actividad').countDocuments();
  if (countActividad === 0) {
    const docsActividad = demo.actividad.map((ev) => ({
      usuario_id: Long.fromNumber(ev.usuario_id),
      tipo: ev.tipo,
      detalle:
        ev.tipo === 'busqueda'
          ? { termino: ev.detalle.termino }
          : { libro_id: Long.fromNumber(ev.detalle.libro_id) },
      creado_en: new Date(ev.creado_en)
    }));
    await db.collection('actividad').insertMany(docsActividad);
    console.log(`[Seed MongoDB Atlas]: Insertados ${docsActividad.length} eventos de actividad.`);
  } else {
    console.log(`[Seed MongoDB Atlas]: La colección actividad ya contiene ${countActividad} documentos.`);
  }

  process.exit(0);
}

ejecutarSeedMongo();
