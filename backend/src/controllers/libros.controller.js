import { getRelationalRepo } from '../repositories/index.js';
import { bibliotecaService } from '../services/biblioteca.service.js';
import { validarLibroPayload } from '../validators/schemas.js';

export const librosController = {
  async listar(req, res, next) {
    try {
      const resultado = await bibliotecaService.listarLibrosHibrido(req.query);
      res.status(200).json({
        ok: true,
        datos: resultado.items,
        paginacion: resultado.paginacion
      });
    } catch (err) {
      next(err);
    }
  },

  async obtenerDetalle(req, res, next) {
    try {
      const libro = await bibliotecaService.obtenerDetalleLibroHibrido(req.params.id);
      res.status(200).json({
        ok: true,
        datos: libro
      });
    } catch (err) {
      next(err);
    }
  },

  async crear(req, res, next) {
    try {
      const validado = validarLibroPayload(req.body, false);
      const relRepo = getRelationalRepo();
      const libro = await relRepo.crearLibro(validado);
      res.status(201).json({
        ok: true,
        mensaje: 'Libro registrado exitosamente en el catálogo.',
        datos: libro
      });
    } catch (err) {
      next(err);
    }
  },

  async actualizar(req, res, next) {
    try {
      const validado = validarLibroPayload(req.body, true);
      const relRepo = getRelationalRepo();
      const libro = await relRepo.actualizarLibro(req.params.id, validado);
      res.status(200).json({
        ok: true,
        mensaje: 'Información del libro actualizada correctamente.',
        datos: libro
      });
    } catch (err) {
      next(err);
    }
  },

  async eliminar(req, res, next) {
    try {
      const relRepo = getRelationalRepo();
      await relRepo.eliminarLibro(req.params.id);
      res.status(200).json({
        ok: true,
        mensaje: 'Libro eliminado del catálogo correctamente.'
      });
    } catch (err) {
      next(err);
    }
  },

  async listarEjemplaresDeLibro(req, res, next) {
    try {
      const relRepo = getRelationalRepo();
      const ejemplares = await relRepo.listarEjemplaresPorLibro(req.params.id);
      res.status(200).json({
        ok: true,
        datos: ejemplares
      });
    } catch (err) {
      next(err);
    }
  }
};
