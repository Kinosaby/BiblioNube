import { AppError } from '../utils/errors.js';

export function sanitizarTexto(valor, maxLen = 500) {
  if (valor === undefined || valor === null) return '';
  return String(valor)
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function esFechaCalendarioValida(fechaISO) {
  if (typeof fechaISO !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fechaISO)) {
    return false;
  }
  const d = new Date(`${fechaISO}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fechaISO;
}

export function validarFechaDevolucion(fecha_devolucion) {
  if (
    fecha_devolucion === undefined ||
    fecha_devolucion === null ||
    String(fecha_devolucion).trim() === ''
  ) {
    return null;
  }
  const limpia = sanitizarTexto(fecha_devolucion, 10);
  if (!esFechaCalendarioValida(limpia)) {
    throw new AppError(
      'La fecha_devolucion debe ser una fecha de calendario válida en formato YYYY-MM-DD.',
      400,
      'VALIDACION_DEVOLUCION'
    );
  }
  return limpia;
}

export function validarLibroPayload(body, esActualizacion = false) {
  const errores = [];

  const titulo =
    body.titulo !== undefined
      ? sanitizarTexto(body.titulo, 200)
      : esActualizacion
      ? undefined
      : '';
  if (!esActualizacion || body.titulo !== undefined) {
    if (!titulo) errores.push('El campo titulo es obligatorio (máximo 200 caracteres).');
  }

  let isbn = undefined;
  if (!esActualizacion || body.isbn !== undefined) {
    isbn =
      body.isbn !== undefined && body.isbn !== null && String(body.isbn).trim() !== ''
        ? String(body.isbn).replace(/[-\s]/g, '').trim()
        : null;

    if (isbn !== null && !/^[0-9]{10}([0-9]{3})?$/.test(isbn)) {
      errores.push('El ISBN debe contener exactamente 10 o 13 dígitos numéricos sin guiones.');
    }
  }

  let editorial = undefined;
  if (!esActualizacion || body.editorial !== undefined) {
    editorial =
      body.editorial !== undefined && body.editorial !== null && String(body.editorial).trim() !== ''
        ? sanitizarTexto(body.editorial, 100)
        : null;
  }

  let anio_publicacion = esActualizacion ? undefined : null;
  if (body.anio_publicacion !== undefined) {
    if (body.anio_publicacion === null || String(body.anio_publicacion).trim() === '') {
      anio_publicacion = null;
    } else {
      anio_publicacion = Number(body.anio_publicacion);
      const anioActual = new Date().getFullYear() + 1;
      if (!Number.isInteger(anio_publicacion) || anio_publicacion < 1450 || anio_publicacion > anioActual) {
        errores.push(`El año de publicación debe ser un número entero entre 1450 y ${anioActual}.`);
      }
    }
  }

  let categoria_id = body.categoria_id !== undefined ? Number(body.categoria_id) : undefined;
  if (!esActualizacion || body.categoria_id !== undefined) {
    if (!Number.isInteger(categoria_id) || categoria_id <= 0) {
      errores.push('Debe seleccionar una categoría válida (categoria_id).');
    }
  }

  let autores_ids = undefined;
  if (body.autores_ids !== undefined || body.autores !== undefined) {
    const rawAutores = Array.isArray(body.autores_ids)
      ? body.autores_ids
      : Array.isArray(body.autores)
      ? body.autores.map((a) => (typeof a === 'object' ? a.id : a))
      : [];
    autores_ids = [...new Set(rawAutores.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0))];
    if (autores_ids.length === 0) {
      errores.push('El libro debe tener al menos un autor asignado.');
    }
  } else if (!esActualizacion) {
    errores.push('El libro debe tener al menos un autor asignado (autores_ids).');
  }

  if (errores.length > 0) {
    throw new AppError(errores.join(' '), 400, 'VALIDACION_LIBRO', errores);
  }

  return {
    isbn,
    titulo,
    editorial,
    anio_publicacion,
    categoria_id,
    autores_ids
  };
}

export function validarEjemplarPayload(body, esActualizacion = false) {
  const estadosPermitidos = ['disponible', 'prestado', 'mantenimiento', 'baja'];
  const errores = [];

  const libro_id = body.libro_id !== undefined ? Number(body.libro_id) : undefined;
  if ((!esActualizacion || body.libro_id !== undefined) && (!Number.isInteger(libro_id) || libro_id <= 0)) {
    errores.push('El campo libro_id es obligatorio y debe ser un entero positivo.');
  }

  const codigo_inventario =
    body.codigo_inventario !== undefined
      ? sanitizarTexto(body.codigo_inventario, 20).toUpperCase()
      : undefined;
  if ((!esActualizacion || body.codigo_inventario !== undefined) && !codigo_inventario) {
    errores.push('El campo codigo_inventario es obligatorio (máximo 20 caracteres).');
  }

  const estado = body.estado !== undefined ? String(body.estado).trim().toLowerCase() : (esActualizacion ? undefined : 'disponible');
  if (estado !== undefined && !estadosPermitidos.includes(estado)) {
    errores.push(`El estado del ejemplar debe ser uno de: ${estadosPermitidos.join(', ')}.`);
  }

  if (errores.length > 0) {
    throw new AppError(errores.join(' '), 400, 'VALIDACION_EJEMPLAR', errores);
  }

  return { libro_id, codigo_inventario, estado };
}

export function validarPrestamoPayload(body) {
  const errores = [];
  const usuario_id = Number(body.usuario_id);
  const ejemplar_id = Number(body.ejemplar_id);
  const fecha_prestamo = sanitizarTexto(body.fecha_prestamo, 10);
  const fecha_limite = sanitizarTexto(body.fecha_limite, 10);

  if (!Number.isInteger(usuario_id) || usuario_id <= 0) {
    errores.push('Debe seleccionar un usuario válido (usuario_id).');
  }
  if (!Number.isInteger(ejemplar_id) || ejemplar_id <= 0) {
    errores.push('Debe seleccionar un ejemplar válido (ejemplar_id).');
  }

  if (!esFechaCalendarioValida(fecha_prestamo)) {
    errores.push('La fecha_prestamo debe ser una fecha válida en formato YYYY-MM-DD.');
  }
  if (!esFechaCalendarioValida(fecha_limite)) {
    errores.push('La fecha_limite debe ser una fecha válida en formato YYYY-MM-DD.');
  }

  if (esFechaCalendarioValida(fecha_prestamo) && esFechaCalendarioValida(fecha_limite)) {
    if (fecha_limite <= fecha_prestamo) {
      errores.push('La fecha límite de devolución (fecha_limite) debe ser posterior a la fecha del préstamo (fecha_prestamo).');
    }
  }

  if (errores.length > 0) {
    throw new AppError(errores.join(' '), 400, 'VALIDACION_PRESTAMO', errores);
  }

  return { usuario_id, ejemplar_id, fecha_prestamo, fecha_limite };
}

export function validarUsuarioPayload(body, esActualizacion = false) {
  const errores = [];
  const rolesPermitidos = ['alumno', 'bibliotecario'];

  const matricula = body.matricula !== undefined ? sanitizarTexto(body.matricula, 20).toUpperCase() : undefined;
  const nombre = body.nombre !== undefined ? sanitizarTexto(body.nombre, 60) : undefined;
  const apellidos = body.apellidos !== undefined ? sanitizarTexto(body.apellidos, 80) : undefined;
  const correo = body.correo !== undefined ? sanitizarTexto(body.correo, 100).toLowerCase() : undefined;
  const rol = body.rol !== undefined ? String(body.rol).trim().toLowerCase() : (esActualizacion ? undefined : 'alumno');

  let activo = esActualizacion ? undefined : true;
  if (body.activo !== undefined) {
    if (typeof body.activo === 'boolean') {
      activo = body.activo;
    } else if (typeof body.activo === 'string') {
      const lower = body.activo.trim().toLowerCase();
      activo = lower !== 'false' && lower !== '0' && lower !== '';
    } else {
      activo = Boolean(body.activo);
    }
  }

  const password = body.password !== undefined ? String(body.password) : undefined;

  if (!esActualizacion) {
    if (!matricula) errores.push('La matrícula es obligatoria (máximo 20 caracteres).');
    if (!nombre) errores.push('El nombre es obligatorio (máximo 60 caracteres).');
    if (!apellidos) errores.push('Los apellidos son obligatorios (máximo 80 caracteres).');
    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      errores.push('Debe proporcionar un correo electrónico institucional válido.');
    }
  } else {
    if (body.matricula !== undefined && !matricula) {
      errores.push('La matrícula no puede estar vacía.');
    }
    if (body.nombre !== undefined && !nombre) {
      errores.push('El nombre no puede estar vacío.');
    }
    if (body.apellidos !== undefined && !apellidos) {
      errores.push('Los apellidos no pueden estar vacíos.');
    }
    if (correo !== undefined && (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo))) {
      errores.push('El correo electrónico proporcionado no es válido.');
    }
  }

  if (!esActualizacion && (!password || password.trim().length < 6)) {
    errores.push('La contraseña es obligatoria al crear un usuario (mínimo 6 caracteres).');
  } else if (password !== undefined && password !== '' && password.length < 6) {
    errores.push('La contraseña debe tener al menos 6 caracteres.');
  }

  if (rol !== undefined && !rolesPermitidos.includes(rol)) {
    errores.push('El rol debe ser alumno o bibliotecario.');
  }

  if (matricula !== undefined && matricula !== '' && rol === 'alumno' && !/^[0-9]+$/.test(matricula)) {
    errores.push('La matrícula de alumno debe contener únicamente números (sin letras ni símbolos).');
  }

  if (errores.length > 0) {
    throw new AppError(errores.join(' '), 400, 'VALIDACION_USUARIO', errores);
  }

  return { matricula, nombre, apellidos, correo, rol, activo, password };
}

export function validarResenaPayload(body) {
  const errores = [];
  const calificacion = Number(body.calificacion);
  const comentario = sanitizarTexto(body.comentario, 1050);

  if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
    errores.push('La calificación debe ser un número entero entre 1 y 5.');
  }
  if (!comentario) {
    errores.push('El comentario de la reseña es obligatorio.');
  } else if (comentario.length > 1000) {
    errores.push('El comentario no puede exceder los 1000 caracteres.');
  }

  let etiquetas = [];
  if (Array.isArray(body.etiquetas)) {
    etiquetas = body.etiquetas
      .map((t) => sanitizarTexto(t, 40).toLowerCase())
      .filter(Boolean)
      .slice(0, 8);
  } else if (typeof body.etiquetas === 'string' && body.etiquetas.trim()) {
    etiquetas = body.etiquetas
      .split(',')
      .map((t) => sanitizarTexto(t, 40).toLowerCase())
      .filter(Boolean)
      .slice(0, 8);
  }

  if (errores.length > 0) {
    throw new AppError(errores.join(' '), 400, 'VALIDACION_RESENA', errores);
  }

  return { calificacion, comentario, etiquetas };
}

export function validarRespuestaResenaPayload(body) {
  const comentario = sanitizarTexto(body.comentario, 1050);
  if (!comentario) {
    throw new AppError('El comentario de la respuesta es obligatorio.', 400, 'VALIDACION_RESPUESTA');
  }
  if (comentario.length > 1000) {
    throw new AppError('La respuesta no puede exceder los 1000 caracteres.', 400, 'VALIDACION_RESPUESTA');
  }
  return { comentario };
}

export function validarActividadPayload(body) {
  const tiposPermitidos = ['busqueda', 'visita'];
  const tipo = String(body.tipo || '').trim().toLowerCase();

  if (!tiposPermitidos.includes(tipo)) {
    throw new AppError('El tipo de actividad debe ser busqueda o visita.', 400, 'VALIDACION_ACTIVIDAD');
  }

  const detalle = body.detalle || {};
  if (tipo === 'busqueda') {
    const termino = sanitizarTexto(detalle.termino, 120);
    if (!termino) {
      throw new AppError('Para actividad de tipo busqueda se requiere detalle.termino.', 400, 'VALIDACION_ACTIVIDAD');
    }
    return { tipo, detalle: { termino } };
  } else {
    const libro_id = Number(detalle.libro_id);
    if (!Number.isInteger(libro_id) || libro_id <= 0) {
      throw new AppError('Para actividad de tipo visita se requiere detalle.libro_id válido.', 400, 'VALIDACION_ACTIVIDAD');
    }
    return { tipo, detalle: { libro_id } };
  }
}
