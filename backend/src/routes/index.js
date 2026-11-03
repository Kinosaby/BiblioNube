import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { librosController } from '../controllers/libros.controller.js';
import { catalogosController } from '../controllers/catalogos.controller.js';
import { prestamosController } from '../controllers/prestamos.controller.js';
import { usuariosController } from '../controllers/usuarios.controller.js';
import { resenasActividadController } from '../controllers/resenasActividad.controller.js';
import {
  autenticarToken,
  autenticarOpcional,
  requerirRol
} from '../middlewares/auth.middleware.js';

const router = Router();

// =============================================================================
// 1. ESTADO DEL SISTEMA Y MODO DEMOSTRACIÓN
// =============================================================================
router.get('/sistema/estado', resenasActividadController.obtenerEstadoSistema);
router.post('/sistema/reiniciar-demo', autenticarToken, requerirRol('bibliotecario'), resenasActividadController.reiniciarDatosDemostracion);

// =============================================================================
// 2. AUTENTICACIÓN Y GESTIÓN DE SESIÓN / PERFIL
// =============================================================================
router.post('/auth/login', authController.login);
router.post('/auth/registro', authController.registro);
router.post('/auth/recuperar-password', authController.recuperarPassword);
router.post('/auth/restablecer-password', authController.restablecerPassword);
router.post('/auth/logout', autenticarOpcional, authController.logout);
router.get('/auth/me', autenticarToken, authController.perfilActual);
router.put('/auth/perfil', autenticarToken, authController.actualizarPerfil);
router.put('/auth/cambiar-password', autenticarToken, authController.cambiarPassword);

// =============================================================================
// 3. LIBROS Y SUS EJEMPLARES / RESEÑAS
// =============================================================================
router.get('/libros', autenticarOpcional, librosController.listar);
router.get('/libros/:id', autenticarOpcional, librosController.obtenerDetalle);
router.post('/libros', autenticarToken, requerirRol('bibliotecario'), librosController.crear);
router.put('/libros/:id', autenticarToken, requerirRol('bibliotecario'), librosController.actualizar);
router.delete('/libros/:id', autenticarToken, requerirRol('bibliotecario'), librosController.eliminar);
router.get('/libros/:id/ejemplares', autenticarOpcional, librosController.listarEjemplaresDeLibro);

// Reseñas por libro y respuestas a reseñas (MongoDB)
router.get('/libros/:id/resenas', autenticarOpcional, resenasActividadController.listarResenasDeLibro);
router.post('/libros/:id/resenas', autenticarToken, resenasActividadController.publicarResena);
router.post('/resenas/:id/respuestas', autenticarToken, resenasActividadController.responderResena);

// =============================================================================
// 4. AUTORES, CATEGORÍAS Y EJEMPLARES
// =============================================================================
router.get('/autores', autenticarOpcional, catalogosController.listarAutores);
router.post('/autores', autenticarToken, requerirRol('bibliotecario'), catalogosController.crearAutor);
router.put('/autores/:id', autenticarToken, requerirRol('bibliotecario'), catalogosController.actualizarAutor);
router.delete('/autores/:id', autenticarToken, requerirRol('bibliotecario'), catalogosController.eliminarAutor);

router.get('/categorias', autenticarOpcional, catalogosController.listarCategorias);
router.post('/categorias', autenticarToken, requerirRol('bibliotecario'), catalogosController.crearCategoria);
router.put('/categorias/:id', autenticarToken, requerirRol('bibliotecario'), catalogosController.actualizarCategoria);
router.delete('/categorias/:id', autenticarToken, requerirRol('bibliotecario'), catalogosController.eliminarCategoria);

router.get('/ejemplares', autenticarOpcional, catalogosController.listarEjemplares);
router.post('/ejemplares', autenticarToken, requerirRol('bibliotecario'), catalogosController.crearEjemplar);
router.put('/ejemplares/:id', autenticarToken, requerirRol('bibliotecario'), catalogosController.actualizarEjemplar);
router.patch('/ejemplares/:id', autenticarToken, requerirRol('bibliotecario'), catalogosController.actualizarEjemplar);
router.delete('/ejemplares/:id', autenticarToken, requerirRol('bibliotecario'), catalogosController.eliminarEjemplar);

// =============================================================================
// 5. PRÉSTAMOS, DEVOLUCIONES Y VENCIDOS
// =============================================================================
router.get('/prestamos/vencidos', autenticarToken, requerirRol('bibliotecario'), prestamosController.listarVencidos);
router.get('/prestamos', autenticarToken, requerirRol('bibliotecario'), prestamosController.listar);
router.post('/prestamos', autenticarToken, requerirRol('bibliotecario'), prestamosController.crear);
router.patch('/prestamos/:id/devolucion', autenticarToken, requerirRol('bibliotecario'), prestamosController.registrarDevolucion);

// =============================================================================
// 6. USUARIOS E HISTORIAL POR USUARIO
// =============================================================================
router.get('/usuarios', autenticarToken, requerirRol('bibliotecario'), usuariosController.listar);
router.post('/usuarios', autenticarToken, requerirRol('bibliotecario'), usuariosController.crear);
router.put('/usuarios/:id', autenticarToken, requerirRol('bibliotecario'), usuariosController.actualizar);
router.get('/usuarios/:id/prestamos', autenticarToken, usuariosController.listarPrestamosDeUsuario);

// =============================================================================
// 7. ACTIVIDAD Y ESTADÍSTICAS HÍBRIDAS
// =============================================================================
router.post('/actividad', autenticarOpcional, resenasActividadController.registrarActividad);
router.get('/estadisticas', autenticarToken, requerirRol('bibliotecario'), resenasActividadController.obtenerEstadisticas);

export default router;
