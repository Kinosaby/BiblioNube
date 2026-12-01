import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const esValorReal = (val) => {
  if (!val || typeof val !== 'string') return false;
  const limpio = val.trim();
  if (!limpio) return false;
  if (
    limpio.includes('tu-proyecto') ||
    limpio.includes('tu_clave') ||
    limpio.includes('usuario:password') ||
    limpio.startsWith('YOUR_')
  ) {
    return false;
  }
  return true;
};

export const env = {
  PORT: Number(process.env.PORT) || 4000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'biblionube_secreto_academico_jwt_2026_seguro',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '12h',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  SUPABASE_URL: (process.env.SUPABASE_URL || '')
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, ''),
  SUPABASE_ANON_KEY: (process.env.SUPABASE_ANON_KEY || '').trim(),
  SUPABASE_SERVICE_ROLE_KEY: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),

  MONGODB_URI: (process.env.MONGODB_URI || '').trim(),
  MONGODB_DB_NAME: (process.env.MONGODB_DB_NAME || 'biblionube').trim(),

  tieneCredencialesSupabase() {
    return (
      esValorReal(this.SUPABASE_URL) &&
      (esValorReal(this.SUPABASE_SERVICE_ROLE_KEY) || esValorReal(this.SUPABASE_ANON_KEY))
    );
  },

  tieneCredencialesMongo() {
    return esValorReal(this.MONGODB_URI) && esValorReal(this.MONGODB_DB_NAME);
  }
};
