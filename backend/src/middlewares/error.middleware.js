import { AppError } from '../utils/errors.js';

export function rutaNoEncontrada(req, res, next) {
  next(
    new AppError(
      `El endpoint solicitado [${req.method} ${req.originalUrl}] no existe en la API de BiblioNube.`,
      404,
      'ENDPOINT_NO_ENCONTRADO'
    )
  );
}

export function manejadorCentralErrores(err, req, res, _next) {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const codigo = err instanceof AppError ? err.code : 'ERROR_INTERNO';
  const mensaje = err.message || 'Ha ocurrido un error interno en el servidor.';

  if (statusCode === 500 && process.env.NODE_ENV !== 'test') {
    console.error('[BiblioNube Error]:', err);
  }

  res.status(statusCode).json({
    ok: false,
    codigo,
    mensaje,
    detalles: err.details || null
  });
}
