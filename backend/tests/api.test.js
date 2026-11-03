import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { inicializarSupabase } from '../src/config/supabase.js';
import { inicializarMongoDB } from '../src/config/mongodb.js';

let server;
let baseUrl;
let tokenBibliotecario = '';
let tokenAlumno = '';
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
  await inicializarSupabase();
  await inicializarMongoDB();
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

test('1. Estado de conexión del sistema e identificación transparente de modo demostración', async () => {
  const { status, data } = await peticion('/api/sistema/estado');
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.equal(typeof data.modo_demostracion, 'boolean');
  assert.ok(data.bases_de_datos.relacional_postgresql_supabase);
  assert.ok(data.bases_de_datos.no_relacional_mongodb_atlas);
});

test('2. Flujo académico Paso 1: Iniciar sesión como bibliotecario', async () => {
  const { status, data } = await peticion('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identificador: 'elena.vargas@biblionube.edu.mx',
      password: 'Biblio2026!'
    })
  });
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.usuario.rol, 'bibliotecario');
  assert.ok(data.token);
  tokenBibliotecario = data.token;
});

test('3. Flujo académico Paso 2: Consultar dashboard y estadísticas iniciales', async () => {
  const { status, data } = await peticion('/api/estadisticas', {
    headers: { Authorization: `Bearer ${tokenBibliotecario}` }
  });
  assert.equal(status, 200);
  assert.ok(data.datos.resumen.total_libros >= 12);
  assert.ok(data.datos.resumen.total_ejemplares >= 10);
  assert.ok(data.datos.resumen.prestamos_vencidos >= 1);
});

test('4. Flujo académico Paso 3 y 4: Agregar autor, categoría y registrar un libro nuevo', async () => {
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

test('5. Flujo académico Paso 5: Registrar dos ejemplares físicos para el nuevo libro', async () => {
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

test('6. Flujo académico Paso 6, 7 y 8: Iniciar sesión como alumno, buscar el libro y consultar disponibilidad', async () => {
  const loginAlumno = await peticion('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identificador: 'ALU-202601',
      password: 'Biblio2026!'
    })
  });
  assert.equal(loginAlumno.status, 200);
  assert.equal(loginAlumno.data.usuario.rol, 'alumno');
  tokenAlumno = loginAlumno.data.token;

  // Verificar que el alumno NO puede acceder a endpoints administrativos
  const intentoAdmin = await peticion('/api/prestamos', {
    headers: { Authorization: `Bearer ${tokenAlumno}` }
  });
  assert.equal(intentoAdmin.status, 403);

  // Buscar libro y registrar evento de actividad
  await peticion('/api/actividad', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAlumno}` },
    body: JSON.stringify({
      tipo: 'busqueda',
      detalle: { termino: 'microservicios' }
    })
  });

  const detalleLibro = await peticion(`/api/libros/${libroCreadoId}`, {
    headers: { Authorization: `Bearer ${tokenAlumno}` }
  });
  assert.equal(detalleLibro.status, 200);
  assert.equal(detalleLibro.data.datos.ejemplares_disponibles, 2);
});

test('7. Flujo académico Paso 9 y 10: Publicar una reseña y responder una reseña en MongoDB', async () => {
  const resResena = await peticion(`/api/libros/${libroCreadoId}/resenas`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAlumno}` },
    body: JSON.stringify({
      calificacion: 5,
      comentario: 'Excelente libro sobre arquitectura distribuida y bases de datos híbridas.',
      etiquetas: ['nube', 'arquitectura', 'microservicios']
    })
  });
  assert.equal(resResena.status, 201);
  resenaCreadaId = resResena.data.datos._id;
  assert.ok(resenaCreadaId);

  const resRespuesta = await peticion(`/api/resenas/${resenaCreadaId}/respuestas`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      comentario: 'Gracias por tu aporte al catálogo académico, Carlos.'
    })
  });
  assert.equal(resRespuesta.status, 201);
  assert.equal(resRespuesta.data.datos.respuestas.length, 1);
});

test('8. Flujo académico Paso 11, 12, 13 y 14: Registrar préstamo, validar restricciones UNIQUE/estado y registrar devolución', async () => {
  // Intentar prestar a usuario inactivo (usuario id 9) -> Debe fallar con 409
  const intentoInactivo = await peticion('/api/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      usuario_id: 9,
      ejemplar_id: ejemplar1Id,
      fecha_prestamo: '2026-11-03',
      fecha_limite: '2026-11-15'
    })
  });
  assert.equal(intentoInactivo.status, 409);

  // Registrar préstamo válido a alumno activo (usuario id 3)
  const prestamoOk = await peticion('/api/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      usuario_id: 3,
      ejemplar_id: ejemplar1Id,
      fecha_prestamo: '2026-11-03',
      fecha_limite: '2026-11-15'
    })
  });
  assert.equal(prestamoOk.status, 201);
  prestamoCreadoId = prestamoOk.data.datos.id;

  // Intentar segundo préstamo activo sobre el mismo ejemplar -> Debe fallar con 409
  const intentoDuplicado = await peticion('/api/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` },
    body: JSON.stringify({
      usuario_id: 4,
      ejemplar_id: ejemplar1Id,
      fecha_prestamo: '2026-11-03',
      fecha_limite: '2026-11-15'
    })
  });
  assert.equal(intentoDuplicado.status, 409);

  // Registrar devolución
  const devOk = await peticion(`/api/prestamos/${prestamoCreadoId}/devolucion`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` }
  });
  assert.equal(devOk.status, 200);
  assert.equal(devOk.data.datos.estado, 'devuelto');

  // Intentar devolver por segunda vez el mismo préstamo -> Debe fallar con 409
  const devDoble = await peticion(`/api/prestamos/${prestamoCreadoId}/devolucion`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${tokenBibliotecario}` }
  });
  assert.equal(devDoble.status, 409);
});
