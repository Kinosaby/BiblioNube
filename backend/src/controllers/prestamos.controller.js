import { getRelationalRepo } from '../repositories/index.js';
import { validarPrestamoPayload, sanitizarTexto } from '../validators/schemas.js';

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
    try {
      const validado = validarPrestamoPayload(req.body);
      const prestamo = await getRelationalRepo().crearPrestamo(validado);
      res.status(201).json({
        ok: true,
        mensaje: 'Préstamo registrado exitosamente. El ejemplar ha pasado a estado "prestado".',
        datos: prestamo
      });
    } catch (err) {
      next(err);
    }
  },

  async registrarDevolucion(req, res, next) {
    try {
      const fechaDevolucion = req.body?.fecha_devolucion
        ? sanitizarTexto(req.body.fecha_devolucion, 10)
        : null;
      const prestamo = await getRelationalRepo().registrarDevolucion(req.params.id, fechaDevolucion);
      res.status(200).json({
        ok: true,
        mensaje: 'Devolución registrada exitosamente. El ejemplar se encuentra nuevamente disponible.',
        datos: prestamo
      });
    } catch (err) {
      next(err);
    }
  }
};
