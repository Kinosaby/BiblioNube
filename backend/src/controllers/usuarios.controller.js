import { getRelationalRepo } from '../repositories/index.js';
import { validarUsuarioPayload } from '../validators/schemas.js';
import { AppError } from '../utils/errors.js';

export const usuariosController = {
  async listar(req, res, next) {
    try {
      const datos = await getRelationalRepo().listarUsuarios(req.query);
      res.status(200).json({
        ok: true,
        datos
      });
    } catch (err) {
      next(err);
    }
  },

  async crear(req, res, next) {
    try {
      const validado = validarUsuarioPayload(req.body, false);
      const nuevo = await getRelationalRepo().crearUsuario(validado);
      res.status(201).json({
        ok: true,
        mensaje: 'Usuario registrado exitosamente.',
        datos: nuevo
      });
    } catch (err) {
      next(err);
    }
  },

  async actualizar(req, res, next) {
    try {
      const validado = validarUsuarioPayload(req.body, true);
      const actualizado = await getRelationalRepo().actualizarUsuario(req.params.id, validado);
      res.status(200).json({
        ok: true,
        mensaje: 'Datos del usuario actualizados correctamente.',
        datos: actualizado
      });
    } catch (err) {
      next(err);
    }
  },

  async listarPrestamosDeUsuario(req, res, next) {
    try {
      const targetUserId = Number(req.params.id);
      if (
        req.usuario.rol !== 'bibliotecario' &&
        Number(req.usuario.id) !== targetUserId
      ) {
        throw new AppError(
          'Un alumno únicamente puede consultar su propio historial de préstamos.',
          403,
          'SIN_PERMISOS'
        );
      }

      const prestamos = await getRelationalRepo().listarPrestamosPorUsuario(targetUserId);
      res.status(200).json({
        ok: true,
        datos: prestamos
      });
    } catch (err) {
      next(err);
    }
  }
};
