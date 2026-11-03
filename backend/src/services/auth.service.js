import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getEstadoSupabase, getSupabaseAuthClient } from '../config/supabase.js';
import { getRelationalRepo } from '../repositories/index.js';
import { AppError } from '../utils/errors.js';
import { validarUsuarioPayload, sanitizarTexto } from '../validators/schemas.js';

const verificacionesRecuperacion = new Map();

function sanitizarUsuario(usuario) {
  return {
    id: usuario.id,
    matricula: usuario.matricula,
    nombre: usuario.nombre,
    apellidos: usuario.apellidos,
    correo: usuario.correo,
    rol: usuario.rol
  };
}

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
      throw new AppError(
        'Debe ingresar su correo institucional o matrícula y su contraseña.',
        400,
        'CREDENCIALES_INCOMPLETAS'
      );
    }

    const repo = getRelationalRepo();
    const usuario = await repo.buscarUsuarioPorCredencial(credencial);

    if (!usuario) {
      throw new AppError(
        'Credenciales incorrectas. Verifique su correo/matrícula y contraseña.',
        401,
        'CREDENCIALES_INVALIDAS'
      );
    }

    if (!usuario.activo) {
      throw new AppError(
        'Esta cuenta de usuario se encuentra inactiva. Contacte al bibliotecario administrador.',
        403,
        'USUARIO_INACTIVO'
      );
    }

    // Sin hash almacenado no se permite acceso (se eliminó la contraseña maestra de respaldo).
    const passwordValido = usuario.password_hash
      ? await bcrypt.compare(String(password), usuario.password_hash)
      : false;

    if (!passwordValido) {
      throw new AppError(
        'Credenciales incorrectas. Verifique su correo/matrícula y contraseña.',
        401,
        'CREDENCIALES_INVALIDAS'
      );
    }

    // Si el usuario aún no tenía hash persistido en la BD, guardar el hash automáticamente
    if (!usuario.password_hash) {
      try {
        await repo.actualizarUsuario(usuario.id, { password: String(password) });
      } catch {
        // Ignorar si falla actualización silenciosa de hash
      }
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

  async recuperarPassword({ correo, matricula }) {
    const correoLimpio = sanitizarTexto(correo, 100).toLowerCase();
    const matriculaLimpia = matricula ? sanitizarTexto(matricula, 20).toUpperCase() : '';

    if (!correoLimpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      throw new AppError(
        'Ingrese un correo electrónico institucional válido.',
        400,
        'CORREO_INVALIDO'
      );
    }

    if (!matriculaLimpia) {
      throw new AppError(
        'Se requieren tanto el correo institucional como la matrícula para verificar su identidad.',
        400,
        'DATOS_INCOMPLETOS'
      );
    }

    const repo = getRelationalRepo();
    const usuario = await repo.buscarUsuarioPorCredencial(correoLimpio);

    if (!usuario) {
      throw new AppError(
        'No se encontró ningún usuario registrado con ese correo institucional.',
        404,
        'USUARIO_NO_ENCONTRADO'
      );
    }

    if (usuario.matricula.toUpperCase() !== matriculaLimpia) {
      throw new AppError(
        'La matrícula proporcionada no coincide con el correo institucional registrado.',
        400,
        'MATRICULA_NO_COINCIDE'
      );
    }

    if (!usuario.activo) {
      throw new AppError(
        'La cuenta asociada a este correo se encuentra inactiva. Acuda con el bibliotecario.',
        403,
        'USUARIO_INACTIVO'
      );
    }

    const estadoSupa = getEstadoSupabase();
    if (estadoSupa.conectado) {
      const supabaseAuth = getSupabaseAuthClient();
      if (supabaseAuth?.auth?.resetPasswordForEmail) {
        try {
          await supabaseAuth.auth.resetPasswordForEmail(correoLimpio);
        } catch {
          // Continuar con el flujo de restablecimiento directo si Supabase Auth no tiene correo configurado
        }
      }
    }

    const token = crypto.randomBytes(24).toString('hex');
    verificacionesRecuperacion.set(Number(usuario.id), {
      token,
      expiresAt: Date.now() + 15 * 60 * 1000
    });

    return {
      enviado: true,
      verificado: true,
      reset_token: token,
      usuario: sanitizarUsuario(usuario),
      mensaje: `Identidad verificada para ${usuario.nombre} ${usuario.apellidos} (${usuario.matricula}). Ingrese su nueva contraseña para actualizar su acceso.`
    };
  },

  async restablecerPassword({ correo, matricula, nueva_password, reset_token }) {
    const correoLimpio = sanitizarTexto(correo, 100).toLowerCase();
    const matriculaLimpia = sanitizarTexto(matricula, 20).toUpperCase();
    const nuevaPassword = String(nueva_password || '');

    if (!correoLimpio || !matriculaLimpia) {
      throw new AppError(
        'Se requieren el correo institucional y la matrícula para restablecer la contraseña.',
        400,
        'DATOS_INCOMPLETOS'
      );
    }

    if (nuevaPassword.length < 6) {
      throw new AppError(
        'La nueva contraseña debe tener al menos 6 caracteres.',
        400,
        'PASSWORD_CORTO'
      );
    }

    const repo = getRelationalRepo();
    const usuario = await repo.buscarUsuarioPorCredencial(correoLimpio);

    if (!usuario || usuario.matricula.toUpperCase() !== matriculaLimpia) {
      throw new AppError(
        'El correo institucional y la matrícula no coinciden con ningún registro activo.',
        400,
        'VERIFICACION_FALLIDA'
      );
    }

    if (!usuario.activo) {
      throw new AppError(
        'Esta cuenta de usuario se encuentra inactiva.',
        403,
        'USUARIO_INACTIVO'
      );
    }

    const verif = verificacionesRecuperacion.get(Number(usuario.id));
    if (!verif || verif.expiresAt < Date.now()) {
      verificacionesRecuperacion.delete(Number(usuario.id));
      throw new AppError(
        'La verificación de recuperación ha expirado o no fue solicitada previamente.',
        400,
        'RECUPERACION_NO_VERIFICADA'
      );
    }

    if (reset_token && String(reset_token) !== verif.token) {
      throw new AppError(
        'El token de restablecimiento no es válido.',
        400,
        'TOKEN_INVALIDO'
      );
    }

    await repo.actualizarUsuario(usuario.id, { password: nuevaPassword });
    verificacionesRecuperacion.delete(Number(usuario.id));

    return {
      restablecido: true,
      mensaje: 'Su contraseña ha sido actualizada exitosamente. Ya puede iniciar sesión con su nueva clave.'
    };
  },

  async actualizarPerfil(usuarioId, body) {
    const repo = getRelationalRepo();
    const actual = await repo.obtenerUsuarioPorId(usuarioId);
    if (!actual) {
      throw new AppError('Usuario no encontrado.', 404, 'USUARIO_NO_ENCONTRADO');
    }

    const payload = {};
    if (body.nombre !== undefined) {
      payload.nombre = sanitizarTexto(body.nombre, 60);
      if (!payload.nombre) throw new AppError('El nombre no puede estar vacío.', 400, 'VALIDACION_PERFIL');
    }
    if (body.apellidos !== undefined) {
      payload.apellidos = sanitizarTexto(body.apellidos, 80);
      if (!payload.apellidos) throw new AppError('Los apellidos no pueden estar vacíos.', 400, 'VALIDACION_PERFIL');
    }
    if (body.correo !== undefined) {
      payload.correo = sanitizarTexto(body.correo, 100).toLowerCase();
      if (!payload.correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.correo)) {
        throw new AppError('Debe ingresar un correo electrónico válido.', 400, 'VALIDACION_PERFIL');
      }
    }
    if (body.matricula !== undefined && actual.rol === 'bibliotecario') {
      payload.matricula = sanitizarTexto(body.matricula, 20).toUpperCase();
      if (!payload.matricula) throw new AppError('La matrícula no puede estar vacía.', 400, 'VALIDACION_PERFIL');
    }

    const usuarioActualizado = await repo.actualizarUsuario(usuarioId, payload);
    const token = firmarToken(usuarioActualizado);

    return {
      token,
      usuario: usuarioActualizado
    };
  },

  async cambiarPassword(usuarioId, { password_actual, nueva_password }) {
    if (!password_actual || !nueva_password) {
      throw new AppError(
        'Debe ingresar su contraseña actual y la nueva contraseña.',
        400,
        'DATOS_INCOMPLETOS'
      );
    }

    if (String(nueva_password).length < 6) {
      throw new AppError(
        'La nueva contraseña debe tener al menos 6 caracteres.',
        400,
        'PASSWORD_CORTO'
      );
    }

    const repo = getRelationalRepo();
    const usuarioConHash = await repo.obtenerUsuarioConHashPorId(usuarioId);
    if (!usuarioConHash) {
      throw new AppError('Usuario no encontrado.', 404, 'USUARIO_NO_ENCONTRADO');
    }

    const actualValido = usuarioConHash.password_hash
      ? await bcrypt.compare(String(password_actual), usuarioConHash.password_hash)
      : false;

    if (!actualValido) {
      throw new AppError(
        'La contraseña actual ingresada es incorrecta.',
        401,
        'PASSWORD_ACTUAL_INCORRECTO'
      );
    }

    await repo.actualizarUsuario(usuarioId, { password: String(nueva_password) });

    return {
      actualizado: true,
      mensaje: 'Contraseña actualizada correctamente.'
    };
  }
};
