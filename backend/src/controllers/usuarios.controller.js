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
      const targetId = Number(req.params.id);
      const validado = validarUsuarioPayload(req.body, true);

      if (validado.matricula !== undefined && validado.rol === undefined) {
        const usuarioActual = await getRelationalRepo().obtenerUsuarioPorId(targetId);
        if (!usuarioActual) {
          throw new AppError('Usuario no encontrado.', 404, 'NO_ENCONTRADO');
        }
        if (usuarioActual.rol === 'alumno' && !/^[0-9]+$/.test(validado.matricula)) {
          throw new AppError(
            'La matrícula de alumno debe contener únicamente números (sin letras ni símbolos).',
            400,
            'VALIDACION_USUARIO'
          );
        }
      }

      if (targetId === Number(req.usuario?.id)) {
        if (validado.activo === false) {
          throw new AppError(
            'No puede desactivar su propia cuenta de bibliotecario en sesión.',
            400,
            'OPERACION_NO_PERMITIDA'
          );
        }
        if (validado.rol && validado.rol !== 'bibliotecario') {
          throw new AppError(
            'No puede revocar su propio rol de bibliotecario en sesión.',
            400,
            'OPERACION_NO_PERMITIDA'
          );
        }
      }

      const actualizado = await getRelationalRepo().actualizarUsuario(targetId, validado);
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
      if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
        throw new AppError('Identificador de usuario inválido.', 400, 'ID_INVALIDO');
      }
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
