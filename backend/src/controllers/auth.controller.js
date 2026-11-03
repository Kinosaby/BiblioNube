import { authService } from '../services/auth.service.js';

export const authController = {
  async login(req, res, next) {
    try {
      const resultado = await authService.iniciarSesion(req.body);
      res.status(200).json({
        ok: true,
        mensaje: 'Sesión iniciada correctamente.',
        ...resultado
      });
    } catch (err) {
      next(err);
    }
  },

  async registro(req, res, next) {
    try {
      const resultado = await authService.registrarAlumno(req.body);
      res.status(201).json({
        ok: true,
        mensaje: 'Cuenta de alumno registrada exitosamente.',
        ...resultado
      });
    } catch (err) {
      next(err);
    }
  },

  async recuperarPassword(req, res, next) {
    try {
      const resultado = await authService.recuperarPassword(req.body);
      res.status(200).json({
        ok: true,
        ...resultado
      });
    } catch (err) {
      next(err);
    }
  },

  async perfilActual(req, res) {
    res.status(200).json({
      ok: true,
      usuario: req.usuario
    });
  }
};
