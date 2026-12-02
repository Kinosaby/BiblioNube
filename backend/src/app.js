import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import {
  rutaNoEncontrada,
  manejadorCentralErrores
} from './middlewares/error.middleware.js';

const app = express();

// Confiar en el proxy inverso de Vercel para rate-limiting por IP real
app.set('trust proxy', 1);

// 1. Seguridad HTTP con Helmet
app.use(helmet());

// 2. Configuración CORS
app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: true
  })
);

// 3. Rate Limiting contra abuso de endpoints
const limitadorGeneral = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    codigo: 'LIMITE_PETICIONES',
    mensaje: 'Demasiadas peticiones desde esta dirección IP. Intente nuevamente en unos minutos.'
  }
});

const limitadorAuth = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    codigo: 'LIMITE_PETICIONES_AUTH',
    mensaje: 'Demasiados intentos de autenticación desde esta dirección IP. Intente nuevamente en 15 minutos.'
  }
});

app.use('/api', limitadorGeneral);
app.use('/api/auth/login', limitadorAuth);
app.use('/api/auth/registro', limitadorAuth);
app.use('/api/auth/recuperar-password', limitadorAuth);
app.use('/api/auth/restablecer-password', limitadorAuth);

// 4. Parseo de JSON con límite seguro
app.use(express.json({ limit: '512kb' }));
app.use(express.urlencoded({ extended: true, limit: '512kb' }));

// 5. Ruta raíz informativa
app.get('/', (req, res) => {
  res.status(200).json({
    ok: true,
    nombre: 'BiblioNube API REST',
    descripcion: 'Sistema de Gestión Bibliotecaria con Bases de Datos Híbridas en la Nube',
    documentacion: '/api/sistema/estado'
  });
});

// 6. Rutas principales de la API
app.use('/api', apiRoutes);

// 7. Manejo centralizado de rutas inexistentes y errores
app.use(rutaNoEncontrada);
app.use(manejadorCentralErrores);

export default app;
