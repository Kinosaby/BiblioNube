import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
let baseUrl;
let tokenBibliotecario = '';
let tokenAlumno = '';
let alumnoActivoId = null;
let alumnoInactivoId = null;
let libroCreadoId = null;
let ejemplar1Id = null;
let ejemplar2Id = null;
let resenaCreadaId = null;
let prestamoCreadoId = null;

async function peticion(ruta, opciones = {}) {
  const res = await fetch(`${baseUrl}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(opciones.headers || {})
    }
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('1. Estado de conexión del sistema', async () => {
  const { status, data } = await peticion('/api/sistema/estado');
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.ok(data.bases_de_datos.relacional_postgresql_supabase);
  assert.ok(data.bases_de_datos.no_relacional_mongodb_atlas);
});

test('2. Iniciar sesión con la cuenta administrativa inicial', async () => {
  const { status, data } = await peticion('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identificador: 'admin@biblionube.edu.mx',
      password: 'Biblio2026!'
    })
  });
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.usuario.rol, 'bibliotecario');
  assert.ok(data.token);
  tokenBibliotecario = data.token;
});

test('3. Verificar que el acervo inicia limpio (0 libros, 0 préstamos)', async () => {
  const { status, data } = await peticion('/api/estadisticas', {
    headers: { Authorization: `Bearer ${tokenBibliotecario}` }
  });
  assert.equal(status, 200);
  assert.equal(data.datos.resumen.total_libros, 0);
  assert.equal(data.datos.resumen.total_ejemplares, 0);
  assert.equal(data.datos.resumen.prestamos_activos, 0);
});

test('4. Registrar autor, categoría y obra bibliográfica', async () => {
  const resCat = await peticion('/api/categorias', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({ nombre: 'Arquitectura en la Nube' })
  });
  assert.equal(resCat.status, 201);
  const nuevaCatId = resCat.data.datos.id;

  const resAut = await peticion('/api/autores', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({ nombre: 'Sam Newman' })
  });
  assert.equal(resAut.status, 201);
  const nuevoAutId = resAut.data.datos.id;

  const resLibro = await peticion('/api/libros', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      isbn: '9781492034025',
      titulo: 'Creación de Microservicios y Sistemas en la Nube',
      editorial: "O'Reilly Media",
      anio_publicacion: 2021,
      categoria_id: nuevaCatId,
      autores_ids: [nuevoAutId]
    })
  });
  assert.equal(resLibro.status, 201);
  libroCreadoId = resLibro.data.datos.id;
  assert.ok(libroCreadoId);
});

test('5. Registrar dos ejemplares físicos para la obra', async () => {
  const ej1 = await peticion('/api/ejemplares', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      libro_id: libroCreadoId,
      codigo_inventario: 'INV-MIC-001',
      estado: 'disponible'
    })
  });
  assert.equal(ej1.status, 201);
  ejemplar1Id = ej1.data.datos.id;

  const ej2 = await peticion('/api/ejemplares', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      libro_id: libroCreadoId,
      codigo_inventario: 'INV-MIC-002',
      estado: 'disponible'
    })
  });
  assert.equal(ej2.status, 201);
  ejemplar2Id = ej2.data.datos.id;
});

test('6. Registrar alumno y consultar disponibilidad en catálogo', async () => {
  // Intentar registrar alumno con letras en la matrícula debe fallar con 400 VALIDACION_USUARIO
  const regConLetras = await peticion('/api/auth/registro', {
    method: 'POST',
    body: JSON.stringify({
      matricula: 'ALU123A',
      nombre: 'Laura',
      apellidos: 'Méndez Ríos',
      correo: 'laura.mendez@institucion.edu.mx',
      password: 'Password123!'
    })
  });
  assert.equal(regConLetras.status, 400);
  assert.equal(regConLetras.data.codigo, 'VALIDACION_USUARIO');

  const regAlumno = await peticion('/api/auth/registro', {
    method: 'POST',
    body: JSON.stringify({
      matricula: '20260001',
      nombre: 'Laura',
      apellidos: 'Méndez Ríos',
      correo: 'laura.mendez@institucion.edu.mx',
      password: 'Password123!'
    })
  });
  assert.equal(regAlumno.status, 201);
  assert.equal(regAlumno.data.usuario.rol, 'alumno');
  tokenAlumno = regAlumno.data.token;
  alumnoActivoId = regAlumno.data.usuario.id;

  const regInactivo = await peticion('/api/usuarios', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      matricula: '20260002',
      nombre: 'Pedro',
      apellidos: 'Soto',
      correo: 'pedro.soto@institucion.edu.mx',
      rol: 'alumno',
      activo: false,
      password: 'Password123!'
    })
  });
  assert.equal(regInactivo.status, 201);
  alumnoInactivoId = regInactivo.data.datos.id;

  const detalleLibro = await peticion(`/api/libros/${libroCreadoId}`, {
    headers: { Authorization: `Bearer ${tokenAlumno}` }
  });
  assert.equal(detalleLibro.status, 200);
  assert.equal(detalleLibro.data.datos.ejemplares_disponibles, 2);

  // Alumno no puede listar todos los préstamos (403)
  const prestamosGlobalAlumno = await peticion('/api/prestamos', {
    headers: { Authorization: `Bearer ${tokenAlumno}` }
  });
  assert.equal(prestamosGlobalAlumno.status, 403);

  // Alumno puede registrar evento de actividad (201)
  const actVisita = await peticion('/api/actividad', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAlumno}` },
    body: JSON.stringify({
      tipo: 'visita',
      detalle: { libro_id: libroCreadoId }
    })
  });
  assert.equal(actVisita.status, 201);
});

test('7. Publicar reseña y respuesta en MongoDB', async () => {
  const resResena = await peticion(`/api/libros/${libroCreadoId}/resenas`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAlumno}` },
    body: JSON.stringify({
      calificacion: 5,
      comentario: 'Excelente libro sobre arquitectura distribuida.',
      etiquetas: ['nube', 'arquitectura']
    })
  });
  assert.equal(resResena.status, 201);
  resenaCreadaId = resResena.data.datos._id;

  const resRespuesta = await peticion(`/api/resenas/${resenaCreadaId}/respuestas`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      comentario: 'Gracias por tu aporte al catálogo.'
    })
  });
  assert.equal(resRespuesta.status, 201);
  assert.equal(resRespuesta.data.datos.respuestas.length, 1);
});

test('8. Registrar préstamo, validar restricciones y registrar devolución', async () => {
  const intentoInactivo = await peticion('/api/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      usuario_id: alumnoInactivoId,
      ejemplar_id: ejemplar1Id,
      fecha_prestamo: '2026-11-03',
      fecha_limite: '2026-11-15'
    })
  });
  assert.equal(intentoInactivo.status, 409);

  const prestamoOk = await peticion('/api/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      usuario_id: alumnoActivoId,
      ejemplar_id: ejemplar1Id,
      fecha_prestamo: '2026-11-03',
      fecha_limite: '2026-11-15'
    })
  });
  assert.equal(prestamoOk.status, 201);
  prestamoCreadoId = prestamoOk.data.datos.id;

  // Intentar crear un segundo préstamo sobre el mismo ejemplar activo debe devolver 409
  const prestamoDuplicado = await peticion('/api/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      usuario_id: alumnoActivoId,
      ejemplar_id: ejemplar1Id,
      fecha_prestamo: '2026-11-03',
      fecha_limite: '2026-11-15'
    })
  });
  assert.equal(prestamoDuplicado.status, 409);

  const devOk = await peticion(`/api/prestamos/${prestamoCreadoId}/devolucion`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` }
  });
  assert.equal(devOk.status, 200);
  assert.equal(devOk.data.datos.estado, 'devuelto');

  // Intentar devolver por segunda vez el mismo préstamo debe devolver 409
  const devDuplicada = await peticion(`/api/prestamos/${prestamoCreadoId}/devolucion`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` }
  });
  assert.equal(devDuplicada.status, 409);
});

test('9. Flujo completo de autenticación: login por matrícula, perfil, cambio y restablecimiento de contraseña', async () => {
  // Login por matrícula
  const loginMat = await peticion('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identificador: '20260001',
      password: 'Password123!'
    })
  });
  assert.equal(loginMat.status, 200);
  assert.equal(loginMat.data.usuario.correo, 'laura.mendez@institucion.edu.mx');

  // Actualizar perfil propio
  const actPerfil = await peticion('/api/auth/perfil', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${loginMat.data.token}` },
    body: JSON.stringify({
      nombre: 'Laura Elena'
    })
  });
  assert.equal(actPerfil.status, 200);
  assert.equal(actPerfil.data.usuario.nombre, 'Laura Elena');

  // Intentar registrar un ejemplar manualmente con estado 'prestado' debe fallar (409)
  const ejPrestadoManual = await peticion('/api/ejemplares', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      libro_id: libroCreadoId,
      codigo_inventario: 'INV-MIC-999',
      estado: 'prestado'
    })
  });
  assert.equal(ejPrestadoManual.status, 409);

  // Intentar cambiar contraseña con clave actual incorrecta debe devolver 401 específico
  const cambioFallido = await peticion('/api/auth/cambiar-password', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${loginMat.data.token}` },
    body: JSON.stringify({
      password_actual: 'ClaveIncorrecta999!',
      nueva_password: 'OtraPassword456!'
    })
  });
  assert.equal(cambioFallido.status, 401);
  assert.equal(cambioFallido.data.codigo, 'PASSWORD_ACTUAL_INCORRECTO');

  // Cambiar contraseña desde sesión activa
  const cambioPass = await peticion('/api/auth/cambiar-password', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${loginMat.data.token}` },
    body: JSON.stringify({
      password_actual: 'Password123!',
      nueva_password: 'NuevaPassword456!'
    })
  });
  assert.equal(cambioPass.status, 200);

  // Verificar recuperación y restablecer contraseña
  const verifRec = await peticion('/api/auth/recuperar-password', {
    method: 'POST',
    body: JSON.stringify({
      correo: 'laura.mendez@institucion.edu.mx',
      matricula: '20260001'
    })
  });
  assert.equal(verifRec.status, 200);
  assert.equal(verifRec.data.verificado, true);
  assert.ok(verifRec.data.reset_token);

  // Intentar restablecer sin reset_token debe ser rechazado (400)
  const restSinToken = await peticion('/api/auth/restablecer-password', {
    method: 'POST',
    body: JSON.stringify({
      correo: 'laura.mendez@institucion.edu.mx',
      matricula: '20260001',
      nueva_password: 'ClaveSinToken789!'
    })
  });
  assert.equal(restSinToken.status, 400);

  const restPass = await peticion('/api/auth/restablecer-password', {
    method: 'POST',
    body: JSON.stringify({
      correo: 'laura.mendez@institucion.edu.mx',
      matricula: '20260001',
      nueva_password: 'ClaveRestablecida789!',
      reset_token: verifRec.data.reset_token
    })
  });
  assert.equal(restPass.status, 200);
  assert.equal(restPass.data.restablecido, true);

  // Confirmar login con la contraseña recién restablecida
  const loginFinal = await peticion('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identificador: 'laura.mendez@institucion.edu.mx',
      password: 'ClaveRestablecida789!'
    })
  });
  assert.equal(loginFinal.status, 200);
  assert.ok(loginFinal.data.token);
});

