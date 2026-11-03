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
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      ok: false,
      codigo: 'JSON_INVALIDO',
      mensaje: 'El cuerpo de la petición contiene JSON malformado.',
      detalles: null
    });
  }

  const esAppError = err instanceof AppError;
  const statusCode = esAppError ? err.statusCode : 500;
  const codigo = esAppError ? err.code : 'ERROR_INTERNO';
  const mensaje = esAppError
    ? err.message
    : 'Ha ocurrido un error interno en el servidor.';

  if (statusCode === 500 && process.env.NODE_ENV !== 'test') {
    console.error('[BiblioNube Error]:', err);
  }

  res.status(statusCode).json({
    ok: false,
    codigo,
    mensaje,
    detalles: esAppError ? err.details || null : null
  });
}
