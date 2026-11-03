import { bibliotecaService } from '../services/biblioteca.service.js';
import { getRelationalRepo } from '../repositories/index.js';
import {
  validarResenaPayload,
  validarRespuestaResenaPayload,
  validarActividadPayload
} from '../validators/schemas.js';
import { getEstadoSupabase } from '../config/supabase.js';
import { getEstadoMongoDB } from '../config/mongodb.js';
import { reiniciarDemoStore } from '../repositories/demo/demoStore.js';

export const resenasActividadController = {
  async listarResenasDeLibro(req, res, next) {
    try {
      const datos = await bibliotecaService.listarResenasDeLibro(req.params.id);
      res.status(200).json({
        ok: true,
        datos
      });
    } catch (err) {
      next(err);
    }
  },

  async publicarResena(req, res, next) {
    try {
      const validado = validarResenaPayload(req.body);
      const usuarioId = req.usuario.id;
      const nueva = await bibliotecaService.publicarResena(req.params.id, usuarioId, validado);
      res.status(201).json({
        ok: true,
        mensaje: 'Reseña publicada exitosamente.',
        datos: nueva
      });
    } catch (err) {
      next(err);
    }
  },

  async responderResena(req, res, next) {
    try {
      const validado = validarRespuestaResenaPayload(req.body);
      const usuarioId = req.usuario.id;
      const actualizada = await bibliotecaService.responderResena(
        req.params.id,
        usuarioId,
        validado
      );
      res.status(201).json({
        ok: true,
        mensaje: 'Respuesta publicada exitosamente.',
        datos: actualizada
      });
    } catch (err) {
      next(err);
    }
  },

  async registrarActividad(req, res, next) {
    try {
      const validado = validarActividadPayload(req.body);
      let usuarioId = req.usuario ? Number(req.usuario.id) : null;
      if (!usuarioId) {
        const usuarios = await getRelationalRepo().listarUsuarios();
        if (!usuarios || usuarios.length === 0) {
          return res.status(201).json({
            ok: true,
            mensaje: 'Evento de actividad omitido (sin usuarios registrados).',
            datos: null
          });
        }
        const usuarioDefault = usuarios.find((u) => Number(u.id) === 1) || usuarios[0];
        usuarioId = Number(usuarioDefault.id);
      }
      const evento = await bibliotecaService.registrarActividad(usuarioId, validado);
      res.status(201).json({
        ok: true,
        mensaje: 'Evento de actividad registrado.',
        datos: evento
      });
    } catch (err) {
      next(err);
    }
  },

  async obtenerEstadisticas(req, res, next) {
    try {
      const datos = await bibliotecaService.obtenerEstadisticasHibridas();
      res.status(200).json({
        ok: true,
        datos
      });
    } catch (err) {
      next(err);
    }
  },

  async obtenerEstadoSistema(req, res) {
    const postgresql = getEstadoSupabase();
    const mongodb = getEstadoMongoDB();
    const modo_demostracion = !postgresql.conectado || !mongodb.conectado;

    res.status(200).json({
      ok: true,
      sistema: 'BiblioNube API REST v1.0',
      modo_demostracion,
      bases_de_datos: {
        relacional_postgresql_supabase: postgresql,
        no_relacional_mongodb_atlas: mongodb
      }
    });
  },

  async reiniciarDatosDemostracion(req, res) {
    reiniciarDemoStore();
    res.status(200).json({
      ok: true,
      mensaje:
        'Los datos del repositorio de demostración han sido restaurados a su estado académico inicial.'
    });
  }
};
