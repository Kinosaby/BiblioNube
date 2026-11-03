import { getEstadoSupabase } from '../config/supabase.js';
import { getEstadoMongoDB } from '../config/mongodb.js';
import { demoRelationalRepository } from './demo/demoRelational.repository.js';
import { demoNonRelationalRepository } from './demo/demoNonRelational.repository.js';
import { postgresRelationalRepository } from './postgres/postgresRelational.repository.js';
import { mongoNonRelationalRepository } from './mongo/mongoNonRelational.repository.js';

/**
 * Selector dinámico de repositorios:
 * - Si Supabase está conectado, utiliza postgresRelationalRepository.
 * - Si no está configurado o no hay conexión, utiliza demoRelationalRepository.
 * - Si MongoDB Atlas está conectado, utiliza mongoNonRelationalRepository.
 * - Si no está configurado o no hay conexión, utiliza demoNonRelationalRepository.
 */
export function getRelationalRepo() {
  if (process.env.NODE_TEST_CONTEXT || process.env.NODE_ENV === 'test') {
    return demoRelationalRepository;
  }
  const estado = getEstadoSupabase();
  return estado.conectado ? postgresRelationalRepository : demoRelationalRepository;
}

export function getNonRelationalRepo() {
  if (process.env.NODE_TEST_CONTEXT || process.env.NODE_ENV === 'test') {
    return demoNonRelationalRepository;
  }
  const estado = getEstadoMongoDB();
  return estado.conectado ? mongoNonRelationalRepository : demoNonRelationalRepository;
}
