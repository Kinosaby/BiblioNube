import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getRelationalRepo } from '../repositories/index.js';
import { AppError } from '../utils/errors.js';

export async function autenticarToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('No autenticado. Se requiere token Bearer.', 401, 'NO_AUTENTICADO');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Token de autenticación vacío.', 401, 'TOKEN_INVALIDO');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch {
      throw new AppError('Sesión inválida o expirada. Inicie sesión nuevamente.', 401, 'TOKEN_EXPIRADO');
    }

    const repo = getRelationalRepo();
    const usuarioActual = await repo.obtenerUsuarioPorId(decoded.id);

    if (!usuarioActual) {
      throw new AppError('El usuario asociado al token no existe.', 401, 'USUARIO_NO_ENCONTRADO');
    }

    if (!usuarioActual.activo) {
      throw new AppError('Su cuenta de usuario se encuentra desactivada.', 403, 'CUENTA_INACTIVA');
    }

    req.usuario = usuarioActual;
    next();
  } catch (err) {
    next(err);
  }
}

export async function autenticarOpcional(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const decoded = jwt.verify(token, env.JWT_SECRET);
      const repo = getRelationalRepo();
      const usuarioActual = await repo.obtenerUsuarioPorId(decoded.id);
      if (usuarioActual && usuarioActual.activo) {
        req.usuario = usuarioActual;
      }
    }
  } catch {
    // Ignorar token inválido en rutas opcionales
  }
  next();
}

export function requerirRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return next(new AppError('No autenticado.', 401, 'NO_AUTENTICADO'));
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return next(
        new AppError(
          `Acceso denegado. Se requiere rol: ${rolesPermitidos.join(' o ')}. Su rol actual es: ${req.usuario.rol}.`,
          403,
          'SIN_PERMISOS'
        )
      );
    }
    next();
  };
}
