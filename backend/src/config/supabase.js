import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

let supabaseAdmin = null;
let supabasePublic = null;

let estadoSupabase = {
  configurado: false,
  conectado: false,
  estado: 'no_configurado', // 'no_configurado' | 'conectado' | 'error_conexion'
  mensaje:
    'Credenciales SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY pendientes de configurar en .env. Operando con almacén local.',
  ultima_verificacion: null
};

async function asegurarAdminInicialSupabase(client) {
  try {
    const { count, error } = await client
      .from('usuarios')
      .select('id', { count: 'exact', head: true })
      .eq('rol', 'bibliotecario');

    if (!error && (count === 0 || count === null)) {
      const password_hash = bcrypt.hashSync('Biblio2026!', 10);
      await client.from('usuarios').upsert(
        [
          {
            matricula: 'ADMIN-001',
            nombre: 'Administrador',
            apellidos: 'Bibliotecario',
            correo: 'admin@biblionube.edu.mx',
            rol: 'bibliotecario',
            activo: true,
            password_hash
          }
        ],
        { onConflict: 'matricula' }
      );
      return;
    }

    const { data: adminInicial } = await client
      .from('usuarios')
      .select('id, password_hash')
      .eq('matricula', 'ADMIN-001')
      .maybeSingle();

    if (adminInicial && !adminInicial.password_hash) {
      const password_hash = bcrypt.hashSync('Biblio2026!', 10);
      await client
        .from('usuarios')
        .update({ password_hash })
        .eq('id', adminInicial.id);
    }
  } catch {
    // Continuar sin interrumpir el arranque si la tabla aún no permite inserción
  }
}

export async function inicializarSupabase() {
  estadoSupabase.ultima_verificacion = new Date().toISOString();

  if (!env.tieneCredencialesSupabase()) {
    estadoSupabase.configurado = false;
    estadoSupabase.conectado = false;
    estadoSupabase.estado = 'no_configurado';
    estadoSupabase.mensaje =
      'Credenciales de Supabase no configuradas en .env. Usando almacén relacional local.';
    return estadoSupabase;
  }

  try {
    estadoSupabase.configurado = true;
    const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY;

    supabaseAdmin = createClient(env.SUPABASE_URL, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });

    if (env.SUPABASE_ANON_KEY) {
      supabasePublic = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      });
    } else {
      supabasePublic = supabaseAdmin;
    }

    // Prueba real de conectividad contra la tabla usuarios
    const { error } = await supabaseAdmin.from('usuarios').select('id').limit(1);

    if (error) {
      estadoSupabase.conectado = false;
      estadoSupabase.estado = 'error_conexion';
      estadoSupabase.mensaje = `Error al verificar tablas en Supabase PostgreSQL: ${error.message}`;
      return estadoSupabase;
    }

    await asegurarAdminInicialSupabase(supabaseAdmin);

    estadoSupabase.conectado = true;
    estadoSupabase.estado = 'conectado';
    estadoSupabase.mensaje = 'Conectado exitosamente a Supabase (PostgreSQL en la nube).';
    return estadoSupabase;
  } catch (err) {
    estadoSupabase.conectado = false;
    estadoSupabase.estado = 'error_conexion';
    estadoSupabase.mensaje = `Fallo de red o configuración con Supabase: ${err.message}`;
    return estadoSupabase;
  }
}

export function getSupabaseClient() {
  return supabaseAdmin;
}

export function getSupabaseAuthClient() {
  return supabasePublic || supabaseAdmin;
}

export function getEstadoSupabase() {
  return { ...estadoSupabase };
}
