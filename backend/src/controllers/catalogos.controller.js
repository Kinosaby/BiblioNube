import { getRelationalRepo } from '../repositories/index.js';
import { sanitizarTexto, validarEjemplarPayload } from '../validators/schemas.js';
import { AppError } from '../utils/errors.js';

export const catalogosController = {
  // ---------------- AUTORES ----------------
  async listarAutores(req, res, next) {
    try {
      const datos = await getRelationalRepo().listarAutores();
      res.status(200).json({ ok: true, datos });
    } catch (err) {
      next(err);
    }
  },

  async crearAutor(req, res, next) {
    try {
      const nombre = sanitizarTexto(req.body.nombre, 120);
      if (!nombre) throw new AppError('El nombre del autor es obligatorio (máximo 120 caracteres).', 400);
      const autor = await getRelationalRepo().crearAutor(nombre);
      res.status(201).json({
        ok: true,
        mensaje: 'Autor registrado correctamente.',
        datos: autor
      });
    } catch (err) {
      next(err);
    }
  },

  async actualizarAutor(req, res, next) {
    try {
      const nombre = sanitizarTexto(req.body.nombre, 120);
      if (!nombre) throw new AppError('El nombre del autor es obligatorio.', 400);
      const autor = await getRelationalRepo().actualizarAutor(req.params.id, nombre);
      res.status(200).json({
        ok: true,
        mensaje: 'Autor actualizado correctamente.',
        datos: autor
      });
    } catch (err) {
      next(err);
    }
  },

  async eliminarAutor(req, res, next) {
    try {
      await getRelationalRepo().eliminarAutor(req.params.id);
      res.status(200).json({
        ok: true,
        mensaje: 'Autor eliminado correctamente.'
      });
    } catch (err) {
      next(err);
    }
  },

  // ---------------- CATEGORÍAS ----------------
  async listarCategorias(req, res, next) {
    try {
      const datos = await getRelationalRepo().listarCategorias();
      res.status(200).json({ ok: true, datos });
    } catch (err) {
      next(err);
    }
  },

  async crearCategoria(req, res, next) {
    try {
      const nombre = sanitizarTexto(req.body.nombre, 60);
      if (!nombre) throw new AppError('El nombre de la categoría es obligatorio (máximo 60 caracteres).', 400);
      const categoria = await getRelationalRepo().crearCategoria(nombre);
      res.status(201).json({
        ok: true,
        mensaje: 'Categoría registrada correctamente.',
        datos: categoria
      });
    } catch (err) {
      next(err);
    }
  },

  async actualizarCategoria(req, res, next) {
    try {
      const nombre = sanitizarTexto(req.body.nombre, 60);
      if (!nombre) throw new AppError('El nombre de la categoría es obligatorio.', 400);
      const categoria = await getRelationalRepo().actualizarCategoria(req.params.id, nombre);
      res.status(200).json({
        ok: true,
        mensaje: 'Categoría actualizada correctamente.',
        datos: categoria
      });
    } catch (err) {
      next(err);
    }
  },

  async eliminarCategoria(req, res, next) {
    try {
      await getRelationalRepo().eliminarCategoria(req.params.id);
      res.status(200).json({
        ok: true,
        mensaje: 'Categoría eliminada correctamente.'
      });
    } catch (err) {
      next(err);
    }
  },

  // ---------------- EJEMPLARES ----------------
  async listarEjemplares(req, res, next) {
    try {
      const datos = await getRelationalRepo().listarTodosEjemplares(req.query);
      res.status(200).json({ ok: true, datos });
    } catch (err) {
      next(err);
    }
  },

  async crearEjemplar(req, res, next) {
    try {
      const validado = validarEjemplarPayload(req.body, false);
      const ejemplar = await getRelationalRepo().crearEjemplar(validado);
      res.status(201).json({
        ok: true,
        mensaje: 'Ejemplar físico registrado exitosamente.',
        datos: ejemplar
      });
    } catch (err) {
      next(err);
    }
  },

  async actualizarEjemplar(req, res, next) {
    try {
      const validado = validarEjemplarPayload(req.body, true);
      const ejemplar = await getRelationalRepo().actualizarEjemplar(req.params.id, validado);
      res.status(200).json({
        ok: true,
        mensaje: 'Ejemplar actualizado correctamente.',
        datos: ejemplar
      });
    } catch (err) {
      next(err);
    }
  },

  async eliminarEjemplar(req, res, next) {
    try {
      await getRelationalRepo().eliminarEjemplar(req.params.id);
      res.status(200).json({
        ok: true,
        mensaje: 'Ejemplar eliminado del inventario.'
      });
    } catch (err) {
      next(err);
    }
  }
};
