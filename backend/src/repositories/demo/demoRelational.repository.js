import bcrypt from 'bcryptjs';
import { getDemoStore, generarSiguienteId, persistirDemoStore } from './demoStore.js';
import { AppError } from '../../utils/errors.js';
import { obtenerFechaHoyISO, evaluarVencimientoPrestamo } from '../../utils/dates.js';

function hidratarLibro(libro, store) {
  const categoria = store.categorias.find((c) => Number(c.id) === Number(libro.categoria_id)) || null;
  const relaciones = store.libros_autores.filter((la) => Number(la.libro_id) === Number(libro.id));
  const autores = relaciones
    .map((rel) => store.autores.find((a) => Number(a.id) === Number(rel.autor_id)))
    .filter(Boolean);

  const ejemplares = store.ejemplares.filter((e) => Number(e.libro_id) === Number(libro.id));
  const total_ejemplares = ejemplares.length;
  const ejemplares_disponibles = ejemplares.filter((e) => e.estado === 'disponible').length;
  const ejemplares_prestados = ejemplares.filter((e) => e.estado === 'prestado').length;
  const ejemplares_mantenimiento = ejemplares.filter((e) => e.estado === 'mantenimiento').length;
  const ejemplares_baja = ejemplares.filter((e) => e.estado === 'baja').length;

  return {
    ...libro,
    categoria,
    categoria_nombre: categoria ? categoria.nombre : 'Sin categoría',
    autores,
    autores_ids: autores.map((a) => a.id),
    total_ejemplares,
    ejemplares_disponibles,
    ejemplares_prestados,
    ejemplares_mantenimiento,
    ejemplares_baja
  };
}

function hidratarPrestamo(prestamo, store) {
  const usuario = store.usuarios.find((u) => Number(u.id) === Number(prestamo.usuario_id)) || null;
  const ejemplar = store.ejemplares.find((e) => Number(e.id) === Number(prestamo.ejemplar_id)) || null;
  const libro = ejemplar
    ? store.libros.find((l) => Number(l.id) === Number(ejemplar.libro_id)) || null
    : null;
  const categoria = libro
    ? store.categorias.find((c) => Number(c.id) === Number(libro.categoria_id)) || null
    : null;

  return evaluarVencimientoPrestamo({
    ...prestamo,
    usuario: usuario
      ? {
          id: usuario.id,
          matricula: usuario.matricula,
          nombre: usuario.nombre,
          apellidos: usuario.apellidos,
          correo: usuario.correo,
          rol: usuario.rol,
          activo: usuario.activo
        }
      : null,
    ejemplar: ejemplar
      ? {
          id: ejemplar.id,
          libro_id: ejemplar.libro_id,
          codigo_inventario: ejemplar.codigo_inventario,
          estado: ejemplar.estado
        }
      : null,
    libro: libro
      ? {
          id: libro.id,
          isbn: libro.isbn,
          titulo: libro.titulo,
          editorial: libro.editorial,
          anio_publicacion: libro.anio_publicacion,
          categoria_id: libro.categoria_id,
          categoria_nombre: categoria ? categoria.nombre : ''
        }
      : null
  });
}

function sanitizarUsuarioPublico(u) {
  if (!u) return null;
  const { password_hash, ...resto } = u;
  return resto;
}

export const demoRelationalRepository = {
  // ---------------- USUARIOS ----------------
  async buscarUsuarioPorCredencial(identificador) {
    const store = getDemoStore();
    const limpio = String(identificador || '').trim().toLowerCase();
    return (
      store.usuarios.find(
        (u) =>
          u.correo.toLowerCase() === limpio ||
          u.matricula.toLowerCase() === limpio
      ) || null
    );
  },

  async obtenerUsuarioPorId(id) {
    const store = getDemoStore();
    const u = store.usuarios.find((item) => Number(item.id) === Number(id));
    return sanitizarUsuarioPublico(u);
  },

  async obtenerUsuarioConHashPorId(id) {
    const store = getDemoStore();
    return store.usuarios.find((item) => Number(item.id) === Number(id)) || null;
  },

  async listarUsuarios(filtros = {}) {
    const store = getDemoStore();
    let resultado = store.usuarios.map(sanitizarUsuarioPublico);

    if (filtros.rol) {
      resultado = resultado.filter((u) => u.rol === filtros.rol);
    }
    if (filtros.activo !== undefined && filtros.activo !== '') {
      const boolActivo = String(filtros.activo) === 'true';
      resultado = resultado.filter((u) => u.activo === boolActivo);
    }
    if (filtros.q) {
      const q = String(filtros.q).toLowerCase();
      resultado = resultado.filter(
        (u) =>
          u.nombre.toLowerCase().includes(q) ||
          u.apellidos.toLowerCase().includes(q) ||
          u.matricula.toLowerCase().includes(q) ||
          u.correo.toLowerCase().includes(q)
      );
    }

    return resultado.map((u) => {
      const prestamosActivos = store.prestamos.filter(
        (p) => Number(p.usuario_id) === Number(u.id) && p.estado === 'activo'
      ).length;
      return { ...u, prestamos_activos: prestamosActivos };
    });
  },

  async crearUsuario(datos) {
    const store = getDemoStore();
    const existeMatricula = store.usuarios.some(
      (u) => u.matricula.toLowerCase() === datos.matricula.toLowerCase()
    );
    if (existeMatricula) {
      throw new AppError(`Ya existe un usuario con la matrícula ${datos.matricula}.`, 409, 'DUPLICADO_MATRICULA');
    }

    const existeCorreo = store.usuarios.some(
      (u) => u.correo.toLowerCase() === datos.correo.toLowerCase()
    );
    if (existeCorreo) {
      throw new AppError(`Ya existe un usuario con el correo ${datos.correo}.`, 409, 'DUPLICADO_CORREO');
    }

    const ahora = new Date().toISOString();
    const password_hash = bcrypt.hashSync(datos.password || 'Biblio2026!', 10);

    const nuevo = {
      id: generarSiguienteId(store.usuarios),
      matricula: datos.matricula,
      nombre: datos.nombre,
      apellidos: datos.apellidos,
      correo: datos.correo,
      rol: datos.rol || 'alumno',
      activo: datos.activo !== undefined ? Boolean(datos.activo) : true,
      password_hash,
      creado_en: ahora,
      actualizado_en: ahora
    };

    store.usuarios.push(nuevo);
    persistirDemoStore();
    return sanitizarUsuarioPublico(nuevo);
  },

  async actualizarUsuario(id, datos) {
    const store = getDemoStore();
    const idx = store.usuarios.findIndex((u) => Number(u.id) === Number(id));
    if (idx === -1) {
      throw new AppError('Usuario no encontrado.', 404, 'NO_ENCONTRADO');
    }

    const actual = store.usuarios[idx];

    if (datos.matricula && datos.matricula.toLowerCase() !== actual.matricula.toLowerCase()) {
      const dupMat = store.usuarios.some(
        (u) => Number(u.id) !== Number(id) && u.matricula.toLowerCase() === datos.matricula.toLowerCase()
      );
      if (dupMat) throw new AppError('La matrícula ya está registrada por otro usuario.', 409, 'DUPLICADO_MATRICULA');
    }

    if (datos.correo && datos.correo.toLowerCase() !== actual.correo.toLowerCase()) {
      const dupCor = store.usuarios.some(
        (u) => Number(u.id) !== Number(id) && u.correo.toLowerCase() === datos.correo.toLowerCase()
      );
      if (dupCor) throw new AppError('El correo ya está registrado por otro usuario.', 409, 'DUPLICADO_CORREO');
    }

    const actualizado = {
      ...actual,
      matricula: datos.matricula ?? actual.matricula,
      nombre: datos.nombre ?? actual.nombre,
      apellidos: datos.apellidos ?? actual.apellidos,
      correo: datos.correo ?? actual.correo,
      rol: datos.rol ?? actual.rol,
      activo: datos.activo !== undefined ? Boolean(datos.activo) : actual.activo,
      password_hash: datos.password ? bcrypt.hashSync(datos.password, 10) : actual.password_hash,
      actualizado_en: new Date().toISOString()
    };

    store.usuarios[idx] = actualizado;
    persistirDemoStore();
    return sanitizarUsuarioPublico(actualizado);
  },

  // ---------------- CATEGORÍAS ----------------
  async listarCategorias() {
    const store = getDemoStore();
    return store.categorias.map((c) => ({
      ...c,
      total_libros: store.libros.filter((l) => Number(l.categoria_id) === Number(c.id)).length
    }));
  },

  async crearCategoria(nombre) {
    const store = getDemoStore();
    const existe = store.categorias.some((c) => c.nombre.toLowerCase() === nombre.toLowerCase());
    if (existe) {
      throw new AppError(`La categoría "${nombre}" ya existe.`, 409, 'DUPLICADO_CATEGORIA');
    }
    const nueva = {
      id: generarSiguienteId(store.categorias),
      nombre,
      creado_en: new Date().toISOString()
    };
    store.categorias.push(nueva);
    persistirDemoStore();
    return { ...nueva, total_libros: 0 };
  },

  async actualizarCategoria(id, nombre) {
    const store = getDemoStore();
    const idx = store.categorias.findIndex((c) => Number(c.id) === Number(id));
    if (idx === -1) throw new AppError('Categoría no encontrada.', 404, 'NO_ENCONTRADO');

    const dup = store.categorias.some(
      (c) => Number(c.id) !== Number(id) && c.nombre.toLowerCase() === nombre.toLowerCase()
    );
    if (dup) throw new AppError(`Ya existe otra categoría con el nombre "${nombre}".`, 409, 'DUPLICADO_CATEGORIA');

    store.categorias[idx] = { ...store.categorias[idx], nombre };
    persistirDemoStore();
    return {
      ...store.categorias[idx],
      total_libros: store.libros.filter((l) => Number(l.categoria_id) === Number(id)).length
    };
  },

  async eliminarCategoria(id) {
    const store = getDemoStore();
    const idx = store.categorias.findIndex((c) => Number(c.id) === Number(id));
    if (idx === -1) throw new AppError('Categoría no encontrada.', 404, 'NO_ENCONTRADO');

    const librosAsociados = store.libros.filter((l) => Number(l.categoria_id) === Number(id)).length;
    if (librosAsociados > 0) {
      throw new AppError(
        `No se puede eliminar la categoría porque tiene ${librosAsociados} libro(s) asociado(s).`,
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    store.categorias.splice(idx, 1);
    persistirDemoStore();
    return true;
  },

  // ---------------- AUTORES ----------------
  async listarAutores() {
    const store = getDemoStore();
    return store.autores.map((a) => ({
      ...a,
      total_libros: store.libros_autores.filter((la) => Number(la.autor_id) === Number(a.id)).length
    }));
  },

  async crearAutor(nombre) {
    const store = getDemoStore();
    const existe = store.autores.some((a) => a.nombre.toLowerCase() === nombre.toLowerCase());
    if (existe) {
      throw new AppError(`El autor "${nombre}" ya se encuentra registrado.`, 409, 'DUPLICADO_AUTOR');
    }
    const nuevo = {
      id: generarSiguienteId(store.autores),
      nombre,
      creado_en: new Date().toISOString()
    };
    store.autores.push(nuevo);
    persistirDemoStore();
    return { ...nuevo, total_libros: 0 };
  },

  async actualizarAutor(id, nombre) {
    const store = getDemoStore();
    const idx = store.autores.findIndex((a) => Number(a.id) === Number(id));
    if (idx === -1) throw new AppError('Autor no encontrado.', 404, 'NO_ENCONTRADO');

    const dup = store.autores.some(
      (a) => Number(a.id) !== Number(id) && a.nombre.toLowerCase() === nombre.toLowerCase()
    );
    if (dup) throw new AppError(`Ya existe otro autor con el nombre "${nombre}".`, 409, 'DUPLICADO_AUTOR');

    store.autores[idx] = { ...store.autores[idx], nombre };
    persistirDemoStore();
    return {
      ...store.autores[idx],
      total_libros: store.libros_autores.filter((la) => Number(la.autor_id) === Number(id)).length
    };
  },

  async eliminarAutor(id) {
    const store = getDemoStore();
    const idx = store.autores.findIndex((a) => Number(a.id) === Number(id));
    if (idx === -1) throw new AppError('Autor no encontrado.', 404, 'NO_ENCONTRADO');

    const librosAsociados = store.libros_autores.filter((la) => Number(la.autor_id) === Number(id)).length;
    if (librosAsociados > 0) {
      throw new AppError(
        `No se puede eliminar el autor porque está vinculado a ${librosAsociados} libro(s).`,
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    store.autores.splice(idx, 1);
    persistirDemoStore();
    return true;
  },

  // ---------------- LIBROS ----------------
  async listarLibros(filtros = {}) {
    const store = getDemoStore();
    let resultado = store.libros.map((l) => hidratarLibro(l, store));

    if (filtros.q) {
      const q = String(filtros.q).toLowerCase().trim();
      resultado = resultado.filter(
        (l) =>
          l.titulo.toLowerCase().includes(q) ||
          (l.isbn && l.isbn.toLowerCase().includes(q)) ||
          (l.editorial && l.editorial.toLowerCase().includes(q)) ||
          l.autores.some((a) => a.nombre.toLowerCase().includes(q))
      );
    }
    if (filtros.titulo) {
      const t = String(filtros.titulo).toLowerCase().trim();
      resultado = resultado.filter((l) => l.titulo.toLowerCase().includes(t));
    }
    if (filtros.isbn) {
      const i = String(filtros.isbn).replace(/[-\s]/g, '').toLowerCase();
      resultado = resultado.filter((l) => l.isbn && l.isbn.toLowerCase().includes(i));
    }
    if (filtros.categoria_id) {
      resultado = resultado.filter((l) => Number(l.categoria_id) === Number(filtros.categoria_id));
    }
    if (filtros.autor_id) {
      resultado = resultado.filter((l) =>
        l.autores.some((a) => Number(a.id) === Number(filtros.autor_id))
      );
    }
    if (filtros.disponible === 'true') {
      resultado = resultado.filter((l) => l.ejemplares_disponibles > 0);
    }

    return resultado;
  },

  async obtenerLibroPorId(id) {
    const store = getDemoStore();
    const libro = store.libros.find((l) => Number(l.id) === Number(id));
    if (!libro) return null;
    const hidratado = hidratarLibro(libro, store);
    const ejemplares = store.ejemplares.filter((e) => Number(e.libro_id) === Number(id));
    return {
      ...hidratado,
      ejemplares
    };
  },

  async crearLibro(datos) {
    const store = getDemoStore();

    if (datos.isbn) {
      const existeIsbn = store.libros.some((l) => l.isbn === datos.isbn);
      if (existeIsbn) {
        throw new AppError(`Ya existe un libro registrado con el ISBN ${datos.isbn}.`, 409, 'DUPLICADO_ISBN');
      }
    }

    const categoriaExiste = store.categorias.some((c) => Number(c.id) === Number(datos.categoria_id));
    if (!categoriaExiste) {
      throw new AppError('La categoría seleccionada no existe.', 400, 'CATEGORIA_NO_EXISTE');
    }

    for (const autorId of datos.autores_ids) {
      const autorExiste = store.autores.some((a) => Number(a.id) === Number(autorId));
      if (!autorExiste) {
        throw new AppError(`El autor con ID ${autorId} no existe.`, 400, 'AUTOR_NO_EXISTE');
      }
    }

    const ahora = new Date().toISOString();
    const nuevoLibro = {
      id: generarSiguienteId(store.libros),
      isbn: datos.isbn,
      titulo: datos.titulo,
      editorial: datos.editorial,
      anio_publicacion: datos.anio_publicacion,
      categoria_id: Number(datos.categoria_id),
      creado_en: ahora,
      actualizado_en: ahora
    };

    store.libros.push(nuevoLibro);

    for (const autorId of datos.autores_ids) {
      store.libros_autores.push({
        libro_id: nuevoLibro.id,
        autor_id: Number(autorId)
      });
    }

    persistirDemoStore();
    return this.obtenerLibroPorId(nuevoLibro.id);
  },

  async actualizarLibro(id, datos) {
    const store = getDemoStore();
    const idx = store.libros.findIndex((l) => Number(l.id) === Number(id));
    if (idx === -1) throw new AppError('Libro no encontrado.', 404, 'NO_ENCONTRADO');

    const actual = store.libros[idx];

    if (datos.isbn && datos.isbn !== actual.isbn) {
      const dupIsbn = store.libros.some(
        (l) => Number(l.id) !== Number(id) && l.isbn === datos.isbn
      );
      if (dupIsbn) {
        throw new AppError(`Ya existe otro libro con el ISBN ${datos.isbn}.`, 409, 'DUPLICADO_ISBN');
      }
    }

    if (datos.categoria_id !== undefined) {
      const catExiste = store.categorias.some((c) => Number(c.id) === Number(datos.categoria_id));
      if (!catExiste) throw new AppError('La categoría seleccionada no existe.', 400, 'CATEGORIA_NO_EXISTE');
    }

    store.libros[idx] = {
      ...actual,
      isbn: datos.isbn !== undefined ? datos.isbn : actual.isbn,
      titulo: datos.titulo !== undefined ? datos.titulo : actual.titulo,
      editorial: datos.editorial !== undefined ? datos.editorial : actual.editorial,
      anio_publicacion:
        datos.anio_publicacion !== undefined ? datos.anio_publicacion : actual.anio_publicacion,
      categoria_id:
        datos.categoria_id !== undefined ? Number(datos.categoria_id) : actual.categoria_id,
      actualizado_en: new Date().toISOString()
    };

    if (Array.isArray(datos.autores_ids) && datos.autores_ids.length > 0) {
      for (const autorId of datos.autores_ids) {
        if (!store.autores.some((a) => Number(a.id) === Number(autorId))) {
          throw new AppError(`El autor con ID ${autorId} no existe.`, 400, 'AUTOR_NO_EXISTE');
        }
      }
      store.libros_autores = store.libros_autores.filter(
        (la) => Number(la.libro_id) !== Number(id)
      );
      for (const autorId of datos.autores_ids) {
        store.libros_autores.push({
          libro_id: Number(id),
          autor_id: Number(autorId)
        });
      }
    }

    persistirDemoStore();
    return this.obtenerLibroPorId(id);
  },

  async eliminarLibro(id) {
    const store = getDemoStore();
    const idx = store.libros.findIndex((l) => Number(l.id) === Number(id));
    if (idx === -1) throw new AppError('Libro no encontrado.', 404, 'NO_ENCONTRADO');

    const ejemplaresAsociados = store.ejemplares.filter((e) => Number(e.libro_id) === Number(id));
    if (ejemplaresAsociados.length > 0) {
      throw new AppError(
        `No se puede eliminar el libro porque cuenta con ${ejemplaresAsociados.length} ejemplar(es) físico(s) registrado(s) en inventario.`,
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    store.libros_autores = store.libros_autores.filter((la) => Number(la.libro_id) !== Number(id));
    store.libros.splice(idx, 1);
    persistirDemoStore();
    return true;
  },

  // ---------------- EJEMPLARES ----------------
  async listarEjemplaresPorLibro(libroId) {
    const store = getDemoStore();
    const libro = store.libros.find((l) => Number(l.id) === Number(libroId));
    if (!libro) throw new AppError('Libro no encontrado.', 404, 'NO_ENCONTRADO');

    return store.ejemplares
      .filter((e) => Number(e.libro_id) === Number(libroId))
      .map((e) => {
        const prestamoActivo = store.prestamos.find(
          (p) => Number(p.ejemplar_id) === Number(e.id) && p.estado === 'activo'
        );
        return {
          ...e,
          libro_titulo: libro.titulo,
          prestamo_activo: prestamoActivo ? hidratarPrestamo(prestamoActivo, store) : null
        };
      });
  },

  async listarTodosEjemplares(filtros = {}) {
    const store = getDemoStore();
    let lista = store.ejemplares.map((e) => {
      const libro = store.libros.find((l) => Number(l.id) === Number(e.libro_id));
      const prestamoActivo = store.prestamos.find(
        (p) => Number(p.ejemplar_id) === Number(e.id) && p.estado === 'activo'
      );
      return {
        ...e,
        libro_titulo: libro ? libro.titulo : 'Desconocido',
        libro_isbn: libro ? libro.isbn : null,
        prestamo_activo: prestamoActivo ? hidratarPrestamo(prestamoActivo, store) : null
      };
    });

    if (filtros.libro_id) {
      lista = lista.filter((e) => Number(e.libro_id) === Number(filtros.libro_id));
    }
    if (filtros.estado) {
      lista = lista.filter((e) => e.estado === filtros.estado);
    }
    if (filtros.q) {
      const q = String(filtros.q).toLowerCase();
      lista = lista.filter(
        (e) =>
          e.codigo_inventario.toLowerCase().includes(q) ||
          e.libro_titulo.toLowerCase().includes(q)
      );
    }

    return lista;
  },

  async crearEjemplar(datos) {
    if (datos.estado === 'prestado') {
      throw new AppError(
        'No se puede registrar un ejemplar directamente en estado "prestado". Debe asignarse mediante un préstamo.',
        409,
        'ESTADO_PRESTADO_MANUAL_NO_PERMITIDO'
      );
    }

    const store = getDemoStore();
    const libro = store.libros.find((l) => Number(l.id) === Number(datos.libro_id));
    if (!libro) throw new AppError('El libro asociado no existe.', 404, 'LIBRO_NO_EXISTE');

    const dupCodigo = store.ejemplares.some(
      (e) => e.codigo_inventario.toUpperCase() === datos.codigo_inventario.toUpperCase()
    );
    if (dupCodigo) {
      throw new AppError(
        `El código de inventario "${datos.codigo_inventario}" ya está asignado a otro ejemplar.`,
        409,
        'DUPLICADO_CODIGO_INVENTARIO'
      );
    }

    const ahora = new Date().toISOString();
    const nuevo = {
      id: generarSiguienteId(store.ejemplares),
      libro_id: Number(datos.libro_id),
      codigo_inventario: datos.codigo_inventario.toUpperCase(),
      estado: datos.estado || 'disponible',
      creado_en: ahora,
      actualizado_en: ahora
    };

    store.ejemplares.push(nuevo);
    persistirDemoStore();
    return {
      ...nuevo,
      libro_titulo: libro.titulo
    };
  },

  async actualizarEjemplar(id, datos) {
    const store = getDemoStore();
    const idx = store.ejemplares.findIndex((e) => Number(e.id) === Number(id));
    if (idx === -1) throw new AppError('Ejemplar no encontrado.', 404, 'NO_ENCONTRADO');

    const actual = store.ejemplares[idx];

    const tienePrestamoActivo = store.prestamos.some(
      (p) => Number(p.ejemplar_id) === Number(id) && p.estado === 'activo'
    );
    if (tienePrestamoActivo && datos.estado && datos.estado !== 'prestado') {
      throw new AppError(
        'No se puede cambiar manualmente el estado de un ejemplar que tiene un préstamo activo. Registre primero su devolución.',
        409,
        'EJEMPLAR_EN_PRESTAMO_ACTIVO'
      );
    }

    if (!tienePrestamoActivo && datos.estado === 'prestado') {
      throw new AppError(
        'No se puede asignar manualmente el estado "prestado" sin registrar un préstamo activo.',
        409,
        'ESTADO_PRESTADO_MANUAL_NO_PERMITIDO'
      );
    }

    if (
      datos.codigo_inventario &&
      datos.codigo_inventario.toUpperCase() !== actual.codigo_inventario.toUpperCase()
    ) {
      const dup = store.ejemplares.some(
        (e) =>
          Number(e.id) !== Number(id) &&
          e.codigo_inventario.toUpperCase() === datos.codigo_inventario.toUpperCase()
      );
      if (dup) {
        throw new AppError(
          `El código de inventario "${datos.codigo_inventario}" ya existe.`,
          409,
          'DUPLICADO_CODIGO_INVENTARIO'
        );
      }
    }

    store.ejemplares[idx] = {
      ...actual,
      codigo_inventario: datos.codigo_inventario
        ? datos.codigo_inventario.toUpperCase()
        : actual.codigo_inventario,
      estado: datos.estado || actual.estado,
      actualizado_en: new Date().toISOString()
    };

    persistirDemoStore();
    return store.ejemplares[idx];
  },

  async eliminarEjemplar(id) {
    const store = getDemoStore();
    const idx = store.ejemplares.findIndex((e) => Number(e.id) === Number(id));
    if (idx === -1) throw new AppError('Ejemplar no encontrado.', 404, 'NO_ENCONTRADO');

    const tieneHistorialPrestamos = store.prestamos.some(
      (p) => Number(p.ejemplar_id) === Number(id)
    );
    if (tieneHistorialPrestamos) {
      throw new AppError(
        'No se puede eliminar físicamente el ejemplar porque tiene historial de préstamos asociado. Puede cambiar su estado a "baja".',
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    store.ejemplares.splice(idx, 1);
    persistirDemoStore();
    return true;
  },

  // ---------------- PRÉSTAMOS Y DEVOLUCIONES ----------------
  async crearPrestamo({ usuario_id, ejemplar_id, fecha_prestamo, fecha_limite }) {
    const store = getDemoStore();

    // 1. Verificar usuario y que esté activo
    const usuario = store.usuarios.find((u) => Number(u.id) === Number(usuario_id));
    if (!usuario) {
      throw new AppError('El usuario seleccionado no existe.', 404, 'USUARIO_NO_EXISTE');
    }
    if (!usuario.activo) {
      throw new AppError(
        `No se permiten préstamos a usuarios inactivos (${usuario.nombre} ${usuario.apellidos}).`,
        409,
        'USUARIO_INACTIVO'
      );
    }

    // 2. Verificar ejemplar
    const idxEjemplar = store.ejemplares.findIndex((e) => Number(e.id) === Number(ejemplar_id));
    if (idxEjemplar === -1) {
      throw new AppError('El ejemplar seleccionado no existe.', 404, 'EJEMPLAR_NO_EXISTE');
    }
    const ejemplar = store.ejemplares[idxEjemplar];

    // 3. Restricción UNIQUE parcial sobre ejemplar_id con estado = 'activo'
    const prestamoActivoExistente = store.prestamos.find(
      (p) => Number(p.ejemplar_id) === Number(ejemplar_id) && p.estado === 'activo' && !p.fecha_devolucion
    );
    if (prestamoActivoExistente) {
      throw new AppError(
        `Restricción de integridad (UNIQUE ejemplar activo): El ejemplar ${ejemplar.codigo_inventario} ya cuenta con un préstamo activo.`,
        409,
        'EJEMPLAR_PRESTAMO_ACTIVO_DUPLICADO'
      );
    }

    // 4. Verificar que no esté en mantenimiento ni dado de baja ni prestado
    if (ejemplar.estado !== 'disponible') {
      throw new AppError(
        `No se puede prestar el ejemplar ${ejemplar.codigo_inventario} porque su estado actual es "${ejemplar.estado}".`,
        409,
        'EJEMPLAR_NO_DISPONIBLE'
      );
    }

    const ahora = new Date().toISOString();
    const nuevoPrestamo = {
      id: generarSiguienteId(store.prestamos),
      usuario_id: Number(usuario_id),
      ejemplar_id: Number(ejemplar_id),
      fecha_prestamo,
      fecha_limite,
      fecha_devolucion: null,
      estado: 'activo',
      creado_en: ahora,
      actualizado_en: ahora
    };

    store.prestamos.push(nuevoPrestamo);
    store.ejemplares[idxEjemplar] = {
      ...ejemplar,
      estado: 'prestado',
      actualizado_en: ahora
    };

    persistirDemoStore();
    return hidratarPrestamo(nuevoPrestamo, store);
  },

  async registrarDevolucion(prestamoId, fechaDevolucionOpcional = null) {
    const store = getDemoStore();
    const idx = store.prestamos.findIndex((p) => Number(p.id) === Number(prestamoId));
    if (idx === -1) {
      throw new AppError('El registro de préstamo no existe.', 404, 'PRESTAMO_NO_ENCONTRADO');
    }

    const prestamo = store.prestamos[idx];
    if (prestamo.estado === 'devuelto' || prestamo.fecha_devolucion !== null) {
      throw new AppError(
        'Este préstamo ya fue devuelto anteriormente. No se permite devolver dos veces el mismo préstamo.',
        409,
        'PRESTAMO_YA_DEVUELTO'
      );
    }

    const fechaReal = fechaDevolucionOpcional || obtenerFechaHoyISO();
    const ahora = new Date().toISOString();

    store.prestamos[idx] = {
      ...prestamo,
      fecha_devolucion: fechaReal,
      estado: 'devuelto',
      actualizado_en: ahora
    };

    const idxEjemplar = store.ejemplares.findIndex(
      (e) => Number(e.id) === Number(prestamo.ejemplar_id)
    );
    if (idxEjemplar !== -1 && store.ejemplares[idxEjemplar].estado === 'prestado') {
      store.ejemplares[idxEjemplar] = {
        ...store.ejemplares[idxEjemplar],
        estado: 'disponible',
        actualizado_en: ahora
      };
    }

    persistirDemoStore();
    return hidratarPrestamo(store.prestamos[idx], store);
  },

  async listarPrestamos(filtros = {}) {
    const store = getDemoStore();
    let lista = store.prestamos.map((p) => hidratarPrestamo(p, store));

    if (filtros.estado) {
      lista = lista.filter((p) => p.estado === filtros.estado);
    }
    if (filtros.usuario_id) {
      lista = lista.filter((p) => Number(p.usuario_id) === Number(filtros.usuario_id));
    }
    if (filtros.vencidos === 'true') {
      lista = lista.filter((p) => p.vencido);
    }
    if (filtros.q) {
      const q = String(filtros.q).toLowerCase();
      lista = lista.filter(
        (p) =>
          (p.usuario &&
            (`${p.usuario.nombre} ${p.usuario.apellidos}`.toLowerCase().includes(q) ||
              p.usuario.matricula.toLowerCase().includes(q))) ||
          (p.libro && p.libro.titulo.toLowerCase().includes(q)) ||
          (p.ejemplar && p.ejemplar.codigo_inventario.toLowerCase().includes(q))
      );
    }

    return lista.sort((a, b) => Number(b.id) - Number(a.id));
  },

  async listarPrestamosVencidos() {
    const store = getDemoStore();
    return store.prestamos
      .map((p) => hidratarPrestamo(p, store))
      .filter((p) => p.vencido)
      .sort((a, b) => b.dias_retraso - a.dias_retraso);
  },

  async listarPrestamosPorUsuario(usuarioId) {
    const store = getDemoStore();
    const usuario = store.usuarios.find((u) => Number(u.id) === Number(usuarioId));
    if (!usuario) throw new AppError('Usuario no encontrado.', 404, 'USUARIO_NO_EXISTE');

    return store.prestamos
      .filter((p) => Number(p.usuario_id) === Number(usuarioId))
      .map((p) => hidratarPrestamo(p, store))
      .sort((a, b) => Number(b.id) - Number(a.id));
  }
};
