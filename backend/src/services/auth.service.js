import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getEstadoSupabase, getSupabaseAuthClient } from '../config/supabase.js';
import { getRelationalRepo } from '../repositories/index.js';
import { AppError } from '../utils/errors.js';
import { validarUsuarioPayload, sanitizarTexto } from '../validators/schemas.js';

function firmarToken(usuario) {
  return jwt.sign(
    {
      id: usuario.id,
      matricula: usuario.matricula,
      correo: usuario.correo,
      rol: usuario.rol
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

export const authService = {
  async iniciarSesion({ identificador, correo, password }) {
    const credencial = sanitizarTexto(identificador || correo, 100);
    if (!credencial || !password) {
      throw new AppError('Debe ingresar su correo o matrícula y su contraseña.', 400, 'CREDENCIALES_INCOMPLETAS');
    }

    const repo = getRelationalRepo();
    const usuario = await repo.buscarUsuarioPorCredencial(credencial);

    if (!usuario) {
      throw new AppError('Credenciales incorrectas. Verifique su correo/matrícula y contraseña.', 401, 'CREDENCIALES_INVALIDAS');
    }

    if (!usuario.activo) {
      throw new AppError(
        'Esta cuenta de usuario se encuentra inactiva. Contacte al bibliotecario administrador.',
        403,
        'USUARIO_INACTIVO'
      );
    }

    const passwordValido = usuario.password_hash
      ? bcrypt.compareSync(String(password), usuario.password_hash)
      : String(password) === 'Biblio2026!';

    if (!passwordValido) {
      throw new AppError('Credenciales incorrectas. Verifique su correo/matrícula y contraseña.', 401, 'CREDENCIALES_INVALIDAS');
    }

    const { password_hash, ...usuarioPublico } = usuario;
    const token = firmarToken(usuarioPublico);

    return {
      token,
      usuario: usuarioPublico
    };
  },

  async registrarAlumno(body) {
    const validado = validarUsuarioPayload({
      ...body,
      rol: 'alumno',
      activo: true
    });

    if (!validado.password || validado.password.length < 6) {
      throw new AppError('La contraseña debe tener al menos 6 caracteres.', 400, 'PASSWORD_CORTO');
    }

    const repo = getRelationalRepo();
    const nuevoUsuario = await repo.crearUsuario(validado);
    const token = firmarToken(nuevoUsuario);

    return {
      token,
      usuario: nuevoUsuario
    };
  },

  async recuperarPassword({ correo }) {
    const correoLimpio = sanitizarTexto(correo, 100).toLowerCase();
    if (!correoLimpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      throw new AppError('Ingrese un correo electrónico institucional válido.', 400, 'CORREO_INVALIDO');
    }

    const repo = getRelationalRepo();
    const usuario = await repo.buscarUsuarioPorCredencial(correoLimpio);

    if (!usuario) {
      throw new AppError('No se encontró ningún usuario registrado con ese correo institucional.', 404, 'USUARIO_NO_ENCONTRADO');
    }

    const estadoSupa = getEstadoSupabase();
    if (estadoSupa.conectado) {
      const supabaseAuth = getSupabaseAuthClient();
      if (supabaseAuth?.auth?.resetPasswordForEmail) {
        await supabaseAuth.auth.resetPasswordForEmail(correoLimpio);
      }
      return {
        enviado: true,
        modo: 'supabase_auth',
        mensaje: `Se ha enviado un enlace de recuperación a ${correoLimpio} mediante Supabase Auth.`
      };
    }

    return {
      enviado: true,
      modo: 'demostracion',
      mensaje: `Solicitud validada para ${usuario.nombre} ${usuario.apellidos} (${correoLimpio}). En modo demostración la contraseña de prueba es "Biblio2026!"; al conectar Supabase Auth se enviará el enlace de restablecimiento por correo.`
    };
  }
};
