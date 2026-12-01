import { MongoClient } from 'mongodb';
import { env } from './env.js';

let mongoClient = null;
let mongoDb = null;

let estadoMongo = {
  configurado: false,
  conectado: false,
  estado: 'no_configurado', // 'no_configurado' | 'conectado' | 'error_conexion'
  mensaje:
    'Credenciales MONGODB_URI pendientes de configurar en .env. Operando con almacén documental local.',
  ultima_verificacion: null
};

const esquemaResenas = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['libro_id', 'usuario_id', 'calificacion', 'comentario', 'creado_en'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      libro_id: { bsonType: ['long', 'int', 'number'] },
      usuario_id: { bsonType: ['long', 'int', 'number'] },
      calificacion: { bsonType: 'int', minimum: 1, maximum: 5 },
      comentario: { bsonType: 'string', minLength: 1, maxLength: 1000 },
      etiquetas: { bsonType: 'array', items: { bsonType: 'string' } },
      respuestas: {
        bsonType: 'array',
        items: {
          bsonType: 'object',
          required: ['usuario_id', 'comentario', 'creado_en'],
          additionalProperties: false,
          properties: {
            usuario_id: { bsonType: ['long', 'int', 'number'] },
            comentario: { bsonType: 'string', minLength: 1, maxLength: 1000 },
            creado_en: { bsonType: 'date' }
          }
        }
      },
      creado_en: { bsonType: 'date' }
    }
  }
};

const esquemaActividad = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['usuario_id', 'tipo', 'detalle', 'creado_en'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      usuario_id: { bsonType: ['long', 'int', 'number'] },
      tipo: { bsonType: 'string', enum: ['busqueda', 'visita'] },
      detalle: {
        bsonType: 'object',
        oneOf: [
          {
            required: ['termino'],
            properties: {
              termino: { bsonType: 'string', minLength: 1 }
            }
          },
          {
            required: ['libro_id'],
            properties: {
              libro_id: { bsonType: ['long', 'int', 'number'] }
            }
          }
        ]
      },
      creado_en: { bsonType: 'date' }
    }
  }
};

async function asegurarColeccionConValidador(db, existentes, nombre, validator) {
  if (!existentes.includes(nombre)) {
    await db.createCollection(nombre, {
      validator,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  } else {
    await db.command({
      collMod: nombre,
      validator,
      validationLevel: 'strict',
      validationAction: 'error'
    });
  }
}

async function asegurarColeccionesEIndices(db) {
  try {
    const existentes = (await db.listCollections().toArray()).map((c) => c.name);

    await asegurarColeccionConValidador(db, existentes, 'resenas', esquemaResenas);
    await asegurarColeccionConValidador(db, existentes, 'actividad', esquemaActividad);

    await db.collection('resenas').createIndex(
      { libro_id: 1, creado_en: -1 },
      { name: 'idx_resenas_libro_fecha' }
    );
    await db.collection('resenas').createIndex(
      { usuario_id: 1 },
      { name: 'idx_resenas_usuario' }
    );
    await db.collection('resenas').createIndex(
      { calificacion: -1 },
      { name: 'idx_resenas_calificacion' }
    );
    await db.collection('actividad').createIndex(
      { tipo: 1, creado_en: -1 },
      { name: 'idx_actividad_tipo_fecha' }
    );
    await db.collection('actividad').createIndex(
      { 'detalle.libro_id': 1 },
      { name: 'idx_actividad_detalle_libro' }
    );
    await db.collection('actividad').createIndex(
      { 'detalle.termino': 1 },
      { name: 'idx_actividad_detalle_termino' }
    );
    await db.collection('actividad').createIndex(
      { usuario_id: 1, creado_en: -1 },
      { name: 'idx_actividad_usuario_fecha' }
    );
  } catch (err) {
    // No desconectar Atlas si el ping fue exitoso pero faltan privilegios de esquema/índices
    console.warn('[BiblioNube MongoDB] Aviso al inicializar validadores/índices:', err.message);
  }
}

export async function inicializarMongoDB() {
  estadoMongo.ultima_verificacion = new Date().toISOString();

  if (!env.tieneCredencialesMongo()) {
    estadoMongo.configurado = false;
    estadoMongo.conectado = false;
    estadoMongo.estado = 'no_configurado';
    estadoMongo.mensaje =
      'Credenciales de MongoDB Atlas no configuradas en .env. Usando almacén documental local.';
    return estadoMongo;
  }

  try {
    estadoMongo.configurado = true;
    mongoClient = new MongoClient(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });

    await mongoClient.connect();
    mongoDb = mongoClient.db(env.MONGODB_DB_NAME);
    await mongoDb.command({ ping: 1 });
    await asegurarColeccionesEIndices(mongoDb);

    estadoMongo.conectado = true;
    estadoMongo.estado = 'conectado';
    estadoMongo.mensaje = `Conectado exitosamente a MongoDB Atlas (Base: ${env.MONGODB_DB_NAME}).`;
    return estadoMongo;
  } catch (err) {
    try {
      await mongoClient?.close();
    } catch {
      // Ignorar error al cerrar cliente fallido
    }
    mongoClient = null;
    mongoDb = null;
    estadoMongo.conectado = false;
    estadoMongo.estado = 'error_conexion';
    estadoMongo.mensaje = `Error al conectar con MongoDB Atlas: ${err.message}`;
    return estadoMongo;
  }
}

export async function cerrarMongoDB() {
  if (mongoClient) {
    try {
      await mongoClient.close();
    } catch {
      // Ignorar errores al cerrar conexión
    }
    mongoClient = null;
    mongoDb = null;
    estadoMongo.conectado = false;
  }
}

export function getMongoDb() {
  return mongoDb;
}

export function getEstadoMongoDB() {
  return { ...estadoMongo };
}
