// =============================================================================
// BIBLIONUBE: DATOS INICIALES DE DEMOSTRACIÓN PARA MONGODB ATLAS
// Archivo: 02_seed_demo.mongodb.js
// =============================================================================

const dbName = process.env.MONGODB_DB_NAME || 'biblionube';
const database = db.getSiblingDB(dbName);

// 1. Insertar reseñas iniciales
database.resenas.insertMany([
  {
    libro_id: NumberLong(1),
    usuario_id: NumberLong(3),
    calificacion: NumberInt(5),
    comentario: 'Lectura indispensable para cualquier estudiante de ingeniería de software. Los capítulos sobre funciones limpias y manejo de errores cambiaron mi forma de programar.',
    etiquetas: ['codigo-limpio', 'buenas-practicas', 'arquitectura'],
    respuestas: [
      {
        usuario_id: NumberLong(4),
        comentario: 'Totalmente de acuerdo, el capítulo de pruebas unitarias me ayudó muchísimo en el proyecto semestral.',
        creado_en: new Date('2026-10-12T14:30:00Z')
      },
      {
        usuario_id: NumberLong(1),
        comentario: 'Excelente recomendación, Carlos. Contamos con tres ejemplares en la sección de Ingeniería de Software.',
        creado_en: new Date('2026-10-13T09:15:00Z')
      }
    ],
    creado_en: new Date('2026-10-10T18:20:00Z')
  },
  {
    libro_id: NumberLong(2),
    usuario_id: NumberLong(4),
    calificacion: NumberInt(5),
    comentario: 'El mejor libro para comprender por qué combinamos bases de datos relacionales como PostgreSQL con documentales como MongoDB en arquitecturas modernas.',
    etiquetas: ['bases-de-datos', 'sistemas-distribuidos', 'nosql'],
    respuestas: [
      {
        usuario_id: NumberLong(5),
        comentario: 'La explicación sobre replicación y particionamiento es súper clara.',
        creado_en: new Date('2026-10-18T11:40:00Z')
      }
    ],
    creado_en: new Date('2026-10-16T16:00:00Z')
  },
  {
    libro_id: NumberLong(3),
    usuario_id: NumberLong(5),
    calificacion: NumberInt(4),
    comentario: 'Muy completo para aprender modelado entidad-relación, normalización y SQL avanzado. Ideal como referencia de cabecera.',
    etiquetas: ['sql', 'modelo-relacional', 'normalizacion'],
    respuestas: [],
    creado_en: new Date('2026-10-20T12:10:00Z')
  },
  {
    libro_id: NumberLong(5),
    usuario_id: NumberLong(6),
    calificacion: NumberInt(5),
    comentario: 'Una obra maestra sobre inteligencia artificial, desde búsqueda heurística hasta aprendizaje profundo moderno.',
    etiquetas: ['ia', 'algoritmos', 'machine-learning'],
    respuestas: [],
    creado_en: new Date('2026-10-22T17:05:00Z')
  },
  {
    libro_id: NumberLong(7),
    usuario_id: NumberLong(8),
    calificacion: NumberInt(5),
    comentario: 'Una joya literaria. La edición disponible en la biblioteca está en excelente estado y su lectura es fascinante.',
    etiquetas: ['realismo-magico', 'literatura', 'clasico'],
    respuestas: [],
    creado_en: new Date('2026-10-25T15:45:00Z')
  },
  {
    libro_id: NumberLong(10),
    usuario_id: NumberLong(7),
    calificacion: NumberInt(4),
    comentario: 'Excelente guía práctica sobre agregaciones, índices y validación de esquemas en MongoDB Atlas.',
    etiquetas: ['mongodb', 'documentos', 'indices'],
    respuestas: [],
    creado_en: new Date('2026-10-28T10:30:00Z')
  }
]);

// 2. Insertar eventos de actividad (búsquedas y visitas)
database.actividad.insertMany([
  { usuario_id: NumberLong(3), tipo: 'busqueda', detalle: { termino: 'bases de datos' }, creado_en: new Date('2026-10-25T09:00:00Z') },
  { usuario_id: NumberLong(4), tipo: 'busqueda', detalle: { termino: 'clean code' }, creado_en: new Date('2026-10-25T10:15:00Z') },
  { usuario_id: NumberLong(5), tipo: 'busqueda', detalle: { termino: 'bases de datos' }, creado_en: new Date('2026-10-26T11:20:00Z') },
  { usuario_id: NumberLong(6), tipo: 'busqueda', detalle: { termino: 'inteligencia artificial' }, creado_en: new Date('2026-10-27T14:00:00Z') },
  { usuario_id: NumberLong(7), tipo: 'busqueda', detalle: { termino: 'mongodb' }, creado_en: new Date('2026-10-28T16:30:00Z') },
  { usuario_id: NumberLong(3), tipo: 'busqueda', detalle: { termino: 'algoritmos' }, creado_en: new Date('2026-10-29T08:45:00Z') },
  { usuario_id: NumberLong(8), tipo: 'busqueda', detalle: { termino: 'clean code' }, creado_en: new Date('2026-10-30T12:10:00Z') },
  { usuario_id: NumberLong(4), tipo: 'busqueda', detalle: { termino: 'bases de datos' }, creado_en: new Date('2026-11-01T09:30:00Z') },

  { usuario_id: NumberLong(3), tipo: 'visita', detalle: { libro_id: NumberLong(1) }, creado_en: new Date('2026-10-25T09:05:00Z') },
  { usuario_id: NumberLong(4), tipo: 'visita', detalle: { libro_id: NumberLong(1) }, creado_en: new Date('2026-10-25T10:20:00Z') },
  { usuario_id: NumberLong(5), tipo: 'visita', detalle: { libro_id: NumberLong(2) }, creado_en: new Date('2026-10-26T11:25:00Z') },
  { usuario_id: NumberLong(6), tipo: 'visita', detalle: { libro_id: NumberLong(2) }, creado_en: new Date('2026-10-26T15:00:00Z') },
  { usuario_id: NumberLong(7), tipo: 'visita', detalle: { libro_id: NumberLong(3) }, creado_en: new Date('2026-10-27T13:10:00Z') },
  { usuario_id: NumberLong(3), tipo: 'visita', detalle: { libro_id: NumberLong(2) }, creado_en: new Date('2026-10-28T10:00:00Z') },
  { usuario_id: NumberLong(8), tipo: 'visita', detalle: { libro_id: NumberLong(5) }, creado_en: new Date('2026-10-29T17:40:00Z') },
  { usuario_id: NumberLong(4), tipo: 'visita', detalle: { libro_id: NumberLong(10) }, creado_en: new Date('2026-10-30T11:15:00Z') },
  { usuario_id: NumberLong(6), tipo: 'visita', detalle: { libro_id: NumberLong(1) }, creado_en: new Date('2026-11-01T14:20:00Z') },
  { usuario_id: NumberLong(5), tipo: 'visita', detalle: { libro_id: NumberLong(4) }, creado_en: new Date('2026-11-02T16:10:00Z') }
]);

print('Datos iniciales de demostración insertados en MongoDB.');
