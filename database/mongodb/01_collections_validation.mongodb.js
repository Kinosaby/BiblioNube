// =============================================================================
// BIBLIONUBE: COLECCIONES, VALIDACIÓN DE ESQUEMA ($jsonSchema) E ÍNDICES
// Motor No Relacional: MongoDB Atlas
// Archivo: 01_collections_validation.mongodb.js
// Ejecutable en mongosh o MongoDB Compass / Atlas Data Explorer
// =============================================================================

const dbName = process.env.MONGODB_DB_NAME || 'biblionube';
const database = db.getSiblingDB(dbName);

// =============================================================================
// 1. COLECCIÓN: resenas
// Almacena opiniones de los alumnos sobre un libro con respuestas anidadas.
// =============================================================================
const resenasValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['libro_id', 'usuario_id', 'calificacion', 'comentario', 'creado_en'],
    additionalProperties: false,
    properties: {
      _id: {
        bsonType: 'objectId',
        description: 'Identificador único generado por MongoDB'
      },
      libro_id: {
        bsonType: ['long', 'int', 'number'],
        description: 'Referencia obligatoria al id del libro en PostgreSQL'
      },
      usuario_id: {
        bsonType: ['long', 'int', 'number'],
        description: 'Referencia obligatoria al id del usuario autor en PostgreSQL'
      },
      calificacion: {
        bsonType: 'int',
        minimum: 1,
        maximum: 5,
        description: 'Calificación entera obligatoria entre 1 y 5'
      },
      comentario: {
        bsonType: 'string',
        minLength: 1,
        maxLength: 1000,
        description: 'Texto de la reseña, obligatorio y máximo 1000 caracteres'
      },
      etiquetas: {
        bsonType: 'array',
        description: 'Palabras clave temáticas opcionales',
        items: {
          bsonType: 'string'
        }
      },
      respuestas: {
        bsonType: 'array',
        description: 'Respuestas anidadas a la reseña',
        items: {
          bsonType: 'object',
          required: ['usuario_id', 'comentario', 'creado_en'],
          additionalProperties: false,
          properties: {
            usuario_id: {
              bsonType: ['long', 'int', 'number'],
              description: 'Referencia al id del usuario en PostgreSQL'
            },
            comentario: {
              bsonType: 'string',
              minLength: 1,
              maxLength: 1000,
              description: 'Texto de la respuesta'
            },
            creado_en: {
              bsonType: 'date',
              description: 'Fecha de creación de la respuesta'
            }
          }
        }
      },
      creado_en: {
        bsonType: 'date',
        description: 'Fecha y hora de publicación de la reseña'
      }
    }
  }
};

if (!database.getCollectionNames().includes('resenas')) {
  database.createCollection('resenas', {
    validator: resenasValidator,
    validationLevel: 'strict',
    validationAction: 'error'
  });
} else {
  database.runCommand({
    collMod: 'resenas',
    validator: resenasValidator,
    validationLevel: 'strict',
    validationAction: 'error'
  });
}

// Índices para consultas frecuentes en resenas
database.resenas.createIndex({ libro_id: 1, creado_en: -1 }, { name: 'idx_resenas_libro_fecha' });
database.resenas.createIndex({ usuario_id: 1 }, { name: 'idx_resenas_usuario' });
database.resenas.createIndex({ calificacion: -1 }, { name: 'idx_resenas_calificacion' });

// =============================================================================
// 2. COLECCIÓN: actividad
// Eventos de búsqueda y consulta (visita) realizados por los usuarios.
// =============================================================================
const actividadValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['usuario_id', 'tipo', 'detalle', 'creado_en'],
    additionalProperties: false,
    properties: {
      _id: {
        bsonType: 'objectId',
        description: 'Identificador único generado por MongoDB'
      },
      usuario_id: {
        bsonType: ['long', 'int', 'number'],
        description: 'Referencia obligatoria al id del usuario en PostgreSQL'
      },
      tipo: {
        bsonType: 'string',
        enum: ['busqueda', 'visita'],
        description: 'Valores permitidos: busqueda o visita'
      },
      detalle: {
        bsonType: 'object',
        description: 'Para busqueda contiene termino (string); para visita contiene libro_id (long)',
        oneOf: [
          {
            required: ['termino'],
            properties: {
              termino: {
                bsonType: 'string',
                minLength: 1
              }
            }
          },
          {
            required: ['libro_id'],
            properties: {
              libro_id: {
                bsonType: ['long', 'int', 'number']
              }
            }
          }
        ]
      },
      creado_en: {
        bsonType: 'date',
        description: 'Fecha y hora del evento'
      }
    }
  }
};

if (!database.getCollectionNames().includes('actividad')) {
  database.createCollection('actividad', {
    validator: actividadValidator,
    validationLevel: 'strict',
    validationAction: 'error'
  });
} else {
  database.runCommand({
    collMod: 'actividad',
    validator: actividadValidator,
    validationLevel: 'strict',
    validationAction: 'error'
  });
}

// Índices para consultas y agregaciones frecuentes en actividad
database.actividad.createIndex({ tipo: 1, creado_en: -1 }, { name: 'idx_actividad_tipo_fecha' });
database.actividad.createIndex({ 'detalle.libro_id': 1 }, { name: 'idx_actividad_detalle_libro' });
database.actividad.createIndex({ 'detalle.termino': 1 }, { name: 'idx_actividad_detalle_termino' });
database.actividad.createIndex({ usuario_id: 1, creado_en: -1 }, { name: 'idx_actividad_usuario_fecha' });

print('Colecciones resenas y actividad configuradas con $jsonSchema e índices en MongoDB.');
