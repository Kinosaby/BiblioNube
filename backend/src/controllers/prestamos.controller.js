import { getRelationalRepo } from '../repositories/index.js';
import { validarPrestamoPayload, validarFechaDevolucion } from '../validators/schemas.js';
import { AppError } from '../utils/errors.js';

const ejemplaresEnOperacion = new Set();
const prestamosEnDevolucion = new Set();

export const prestamosController = {
  async listar(req, res, next) {
    try {
      const datos = await getRelationalRepo().listarPrestamos(req.query);
      res.status(200).json({
        ok: true,
        datos
      });
    } catch (err) {
      next(err);
    }
  },

  async listarVencidos(req, res, next) {
    try {
      const datos = await getRelationalRepo().listarPrestamosVencidos();
      res.status(200).json({
        ok: true,
        datos
      });
    } catch (err) {
      next(err);
    }
  },

  async crear(req, res, next) {
    let ejemplarKey = null;
    try {
      const validado = validarPrestamoPayload(req.body);
      ejemplarKey = Number(validado.ejemplar_id);
      if (ejemplaresEnOperacion.has(ejemplarKey)) {
        throw new AppError(
          'El ejemplar se encuentra en proceso de préstamo concurrente. Intente nuevamente.',
          409,
          'OPERACION_CONCURRENTE'
        );
      }
      ejemplaresEnOperacion.add(ejemplarKey);

      const prestamo = await getRelationalRepo().crearPrestamo(validado);
      res.status(201).json({
        ok: true,
        mensaje: 'Préstamo registrado exitosamente. El ejemplar ha pasado a estado "prestado".',
        datos: prestamo
      });
    } catch (err) {
      next(err);
    } finally {
      if (ejemplarKey !== null) {
        ejemplaresEnOperacion.delete(ejemplarKey);
      }
    }
  },

  async registrarDevolucion(req, res, next) {
    const prestamoKey = Number(req.params.id);
    if (prestamosEnDevolucion.has(prestamoKey)) {
      return next(
        new AppError(
          'Este préstamo ya se encuentra en proceso de devolución.',
          409,
          'OPERACION_CONCURRENTE'
        )
      );
    }
    prestamosEnDevolucion.add(prestamoKey);

    try {
      const fechaDevolucion = validarFechaDevolucion(req.body?.fecha_devolucion);
      const prestamo = await getRelationalRepo().registrarDevolucion(req.params.id, fechaDevolucion);
      res.status(200).json({
        ok: true,
        mensaje: 'Devolución registrada exitosamente. El ejemplar se encuentra nuevamente disponible.',
        datos: prestamo
      });
    } catch (err) {
      next(err);
    } finally {
      prestamosEnDevolucion.delete(prestamoKey);
    }
  }
};
