import { getRelationalRepo, getNonRelationalRepo } from '../repositories/index.js';
import { AppError } from '../utils/errors.js';

const NOMBRES_MESES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
];

function formatearMesAnio(fechaISO) {
  if (!fechaISO) return 'N/A';
  const partes = String(fechaISO).slice(0, 7).split('-');
  if (partes.length < 2) return fechaISO;
  const anio = partes[0];
  const mesIdx = Number(partes[1]) - 1;
  return `${NOMBRES_MESES[mesIdx] || partes[1]} ${anio}`;
}

export const bibliotecaService = {
  async enriquecerResenasConUsuarios(resenas) {
    if (!Array.isArray(resenas) || resenas.length === 0) return [];
    const relRepo = getRelationalRepo();
    const usuarios = await relRepo.listarUsuarios();
    const mapUsuarios = Object.fromEntries(usuarios.map((u) => [Number(u.id), u]));

    return resenas.map((r) => {
      const autorResena = mapUsuarios[Number(r.usuario_id)] || null;
      const respuestasEnriquecidas = (r.respuestas || []).map((resp) => {
        const autorResp = mapUsuarios[Number(resp.usuario_id)] || null;
        return {
          ...resp,
          usuario: autorResp
            ? {
                id: autorResp.id,
                nombre: autorResp.nombre,
                apellidos: autorResp.apellidos,
                matricula: autorResp.matricula,
                rol: autorResp.rol
              }
            : {
                id: resp.usuario_id,
                nombre: 'Usuario',
                apellidos: `#${resp.usuario_id}`,
                matricula: 'N/A',
                rol: 'alumno'
              }
        };
      });

      return {
        ...r,
        usuario: autorResena
          ? {
              id: autorResena.id,
              nombre: autorResena.nombre,
              apellidos: autorResena.apellidos,
              matricula: autorResena.matricula,
              rol: autorResena.rol
            }
          : {
              id: r.usuario_id,
              nombre: 'Usuario',
              apellidos: `#${r.usuario_id}`,
              matricula: 'N/A',
              rol: 'alumno'
            },
        respuestas: respuestasEnriquecidas
      };
    });
  },

  async listarLibrosHibrido(filtros = {}) {
    const relRepo = getRelationalRepo();
    const nonRelRepo = getNonRelationalRepo();

    const [libros, todasResenas] = await Promise.all([
      relRepo.listarLibros(filtros),
      nonRelRepo.listarTodasResenas()
    ]);

    const resenasPorLibro = {};
    for (const r of todasResenas) {
      const lid = Number(r.libro_id);
      if (!resenasPorLibro[lid]) resenasPorLibro[lid] = [];
      resenasPorLibro[lid].push(r);
    }

    const librosEnriquecidos = libros.map((libro) => {
      const listaRes = resenasPorLibro[Number(libro.id)] || [];
      const total_resenas = listaRes.length;
      const calificacion_promedio =
        total_resenas > 0
          ? Number(
              (
                listaRes.reduce((acc, item) => acc + Number(item.calificacion), 0) /
                total_resenas
              ).toFixed(1)
            )
          : 0;

      return {
        ...libro,
        total_resenas,
        calificacion_promedio
      };
    });

    const page = Math.max(1, Number(filtros.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filtros.limit) || 50));
    const total = librosEnriquecidos.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const inicio = (page - 1) * limit;
    const paginados = librosEnriquecidos.slice(inicio, inicio + limit);

    return {
      items: paginados,
      paginacion: {
        total,
        page,
        limit,
        totalPages
      }
    };
  },

  async obtenerDetalleLibroHibrido(libroId) {
    const relRepo = getRelationalRepo();
    const nonRelRepo = getNonRelationalRepo();

    const libro = await relRepo.obtenerLibroPorId(libroId);
    if (!libro) {
      throw new AppError('El libro solicitado no existe en el catálogo.', 404, 'LIBRO_NO_ENCONTRADO');
    }

    const resenasCrudas = await nonRelRepo.listarResenasPorLibro(libroId);
    const resenas = await this.enriquecerResenasConUsuarios(resenasCrudas);

    const total_resenas = resenas.length;
    const calificacion_promedio =
      total_resenas > 0
        ? Number(
            (
              resenas.reduce((acc, item) => acc + Number(item.calificacion), 0) /
              total_resenas
            ).toFixed(1)
          )
        : 0;

    return {
      ...libro,
      total_resenas,
      calificacion_promedio,
      resenas
    };
  },

  async listarResenasDeLibro(libroId) {
    const relRepo = getRelationalRepo();
    const nonRelRepo = getNonRelationalRepo();

    const libro = await relRepo.obtenerLibroPorId(libroId);
    if (!libro) {
      throw new AppError('El libro solicitado no existe.', 404, 'LIBRO_NO_ENCONTRADO');
    }

    const resenasCrudas = await nonRelRepo.listarResenasPorLibro(libroId);
    return this.enriquecerResenasConUsuarios(resenasCrudas);
  },

  async publicarResena(libroId, usuarioId, datosValidados) {
    const relRepo = getRelationalRepo();
    const nonRelRepo = getNonRelationalRepo();

    // Validar integridad referencial cruzada PostgreSQL -> MongoDB
    const [libro, usuario, resenasExistentes] = await Promise.all([
      relRepo.obtenerLibroPorId(libroId),
      relRepo.obtenerUsuarioPorId(usuarioId),
      nonRelRepo.listarResenasPorLibro(libroId)
    ]);

    if (!libro) {
      throw new AppError('No se puede publicar la reseña: el libro no existe en PostgreSQL.', 404, 'LIBRO_NO_ENCONTRADO');
    }
    if (!usuario) {
      throw new AppError('No se puede publicar la reseña: el usuario no existe en PostgreSQL.', 404, 'USUARIO_NO_ENCONTRADO');
    }

    const yaPublico = (resenasExistentes || []).some(
      (r) => Number(r.usuario_id) === Number(usuarioId)
    );
    if (yaPublico) {
      throw new AppError('Ya has publicado una reseña para este libro.', 409, 'RESENA_DUPLICADA');
    }

    const creada = await nonRelRepo.crearResena({
      libro_id: Number(libroId),
      usuario_id: Number(usuarioId),
      calificacion: datosValidados.calificacion,
      comentario: datosValidados.comentario,
      etiquetas: datosValidados.etiquetas
    });

    const [enriquecida] = await this.enriquecerResenasConUsuarios([creada]);
    return enriquecida;
  },

  async responderResena(resenaId, usuarioId, datosValidados) {
    const relRepo = getRelationalRepo();
    const nonRelRepo = getNonRelationalRepo();

    const usuario = await relRepo.obtenerUsuarioPorId(usuarioId);
    if (!usuario) {
      throw new AppError('El usuario que responde no existe en la base relacional.', 404, 'USUARIO_NO_ENCONTRADO');
    }

    const actualizada = await nonRelRepo.agregarRespuestaAResena(resenaId, {
      usuario_id: Number(usuarioId),
      comentario: datosValidados.comentario
    });

    const [enriquecida] = await this.enriquecerResenasConUsuarios([actualizada]);
    return enriquecida;
  },

  async registrarActividad(usuarioId, datosValidados) {
    const relRepo = getRelationalRepo();
    const nonRelRepo = getNonRelationalRepo();

    const usuario = await relRepo.obtenerUsuarioPorId(usuarioId);
    if (!usuario) {
      throw new AppError('El usuario asociado al evento de actividad no existe.', 404, 'USUARIO_NO_ENCONTRADO');
    }

    if (datosValidados.tipo === 'visita') {
      const libro = await relRepo.obtenerLibroPorId(datosValidados.detalle.libro_id);
      if (!libro) {
        throw new AppError('El libro visitado no existe en la base relacional.', 404, 'LIBRO_NO_ENCONTRADO');
      }
    }

    return nonRelRepo.registrarActividad({
      usuario_id: Number(usuarioId),
      tipo: datosValidados.tipo,
      detalle: datosValidados.detalle
    });
  },

  async obtenerEstadisticasHibridas() {
    const relRepo = getRelationalRepo();
    const nonRelRepo = getNonRelationalRepo();

    const [
      libros,
      ejemplares,
      prestamos,
      usuarios,
      categorias,
      resenas,
      actividad
    ] = await Promise.all([
      relRepo.listarLibros(),
      relRepo.listarTodosEjemplares(),
      relRepo.listarPrestamos(),
      relRepo.listarUsuarios(),
      relRepo.listarCategorias(),
      nonRelRepo.listarTodasResenas(),
      nonRelRepo.listarActividad(300)
    ]);

    const mapLibros = Object.fromEntries(libros.map((l) => [Number(l.id), l]));
    const mapUsuarios = Object.fromEntries(usuarios.map((u) => [Number(u.id), u]));
    const mapCategorias = Object.fromEntries(categorias.map((c) => [Number(c.id), c]));

    // 1. Indicadores principales (KPIs)
    const total_libros = libros.length;
    const total_ejemplares = ejemplares.length;
    const ejemplares_disponibles = ejemplares.filter((e) => e.estado === 'disponible').length;
    const ejemplares_prestados = ejemplares.filter((e) => e.estado === 'prestado').length;
    const ejemplares_mantenimiento = ejemplares.filter((e) => e.estado === 'mantenimiento').length;
    const ejemplares_baja = ejemplares.filter((e) => e.estado === 'baja').length;

    const prestamos_activos = prestamos.filter((p) => p.estado === 'activo').length;
    const alertas_vencidos = prestamos.filter((p) => p.vencido);
    const prestamos_vencidos = alertas_vencidos.length;
    const prestamos_devueltos = prestamos.filter((p) => p.estado === 'devuelto').length;

    const total_alumnos = usuarios.filter((u) => u.rol === 'alumno').length;
    const total_bibliotecarios = usuarios.filter((u) => u.rol === 'bibliotecario').length;

    // 2. Préstamos por mes (PostgreSQL)
    const mapaMeses = {};
    for (const p of prestamos) {
      const claveMes = String(p.fecha_prestamo).slice(0, 7);
      if (!mapaMeses[claveMes]) {
        mapaMeses[claveMes] = {
          clave: claveMes,
          mes: formatearMesAnio(p.fecha_prestamo),
          prestamos: 0,
          devueltos: 0,
          activos: 0
        };
      }
      mapaMeses[claveMes].prestamos += 1;
      if (p.estado === 'devuelto') mapaMeses[claveMes].devueltos += 1;
      if (p.estado === 'activo') mapaMeses[claveMes].activos += 1;
    }
    const prestamos_por_mes = Object.values(mapaMeses).sort((a, b) =>
      a.clave.localeCompare(b.clave)
    );

    // 3. Libros más consultados / visitados (MongoDB actividad tipo: 'visita' + PostgreSQL libros)
    const conteoVisitasPorLibro = {};
    for (const ev of actividad) {
      if (ev.tipo === 'visita' && ev.detalle?.libro_id) {
        const lid = Number(ev.detalle.libro_id);
        conteoVisitasPorLibro[lid] = (conteoVisitasPorLibro[lid] || 0) + 1;
      }
    }
    const libros_mas_consultados = Object.entries(conteoVisitasPorLibro)
      .map(([libroId, visitas]) => {
        const lib = mapLibros[Number(libroId)];
        return {
          libro_id: Number(libroId),
          titulo: lib ? lib.titulo : `Libro #${libroId}`,
          titulo_corto: lib
            ? lib.titulo.length > 28
              ? `${lib.titulo.slice(0, 28)}...`
              : lib.titulo
            : `Libro #${libroId}`,
          categoria: lib ? lib.categoria_nombre : 'General',
          visitas
        };
      })
      .sort((a, b) => b.visitas - a.visitas)
      .slice(0, 7);

    // 4. Términos y libros más buscados (MongoDB actividad tipo: 'busqueda')
    const conteoBusquedas = {};
    for (const ev of actividad) {
      if (ev.tipo === 'busqueda' && ev.detalle?.termino) {
        const term = String(ev.detalle.termino).toLowerCase().trim();
        if (term) {
          conteoBusquedas[term] = (conteoBusquedas[term] || 0) + 1;
        }
      }
    }
    const libros_mas_buscados = Object.entries(conteoBusquedas)
      .map(([termino, busquedas]) => ({
        termino,
        busquedas
      }))
      .sort((a, b) => b.busquedas - a.busquedas)
      .slice(0, 7);

    // 5. Libros más prestados (PostgreSQL prestamos)
    const conteoPrestamosPorLibro = {};
    for (const p of prestamos) {
      const lid = p.libro?.id || p.ejemplar?.libro_id;
      if (lid) {
        conteoPrestamosPorLibro[Number(lid)] = (conteoPrestamosPorLibro[Number(lid)] || 0) + 1;
      }
    }
    const libros_mas_prestados = Object.entries(conteoPrestamosPorLibro)
      .map(([libroId, total_prestamos]) => {
        const lib = mapLibros[Number(libroId)];
        return {
          libro_id: Number(libroId),
          titulo: lib ? lib.titulo : `Libro #${libroId}`,
          titulo_corto: lib
            ? lib.titulo.length > 28
              ? `${lib.titulo.slice(0, 28)}...`
              : lib.titulo
            : `Libro #${libroId}`,
          categoria: lib ? lib.categoria_nombre : 'General',
          total_prestamos
        };
      })
      .sort((a, b) => b.total_prestamos - a.total_prestamos)
      .slice(0, 7);

    // 6. Categorías más populares (Híbrido: préstamos en PostgreSQL + visitas en MongoDB)
    const statsPorCategoria = {};
    for (const cat of categorias) {
      statsPorCategoria[Number(cat.id)] = {
        categoria_id: cat.id,
        nombre: cat.nombre,
        nombre_corto: cat.nombre.length > 24 ? `${cat.nombre.slice(0, 24)}...` : cat.nombre,
        total_libros: cat.total_libros || 0,
        prestamos: 0,
        visitas: 0,
        indice_popularidad: 0
      };
    }

    for (const p of prestamos) {
      const catId = p.libro?.categoria_id;
      if (catId && statsPorCategoria[Number(catId)]) {
        statsPorCategoria[Number(catId)].prestamos += 1;
        statsPorCategoria[Number(catId)].indice_popularidad += 2;
      }
    }

    for (const ev of actividad) {
      if (ev.tipo === 'visita' && ev.detalle?.libro_id) {
        const lib = mapLibros[Number(ev.detalle.libro_id)];
        if (lib && statsPorCategoria[Number(lib.categoria_id)]) {
          statsPorCategoria[Number(lib.categoria_id)].visitas += 1;
          statsPorCategoria[Number(lib.categoria_id)].indice_popularidad += 1;
        }
      }
    }

    const categorias_mas_populares = Object.values(statsPorCategoria).sort(
      (a, b) => b.indice_popularidad - a.indice_popularidad
    );

    // 7. Préstamos recientes y próximos a vencer
    const prestamos_recientes = prestamos.slice(0, 8);
    const prestamos_proximos_vencer = prestamos
      .filter((p) => p.estado === 'activo' && !p.vencido && p.proximo_a_vencer)
      .sort((a, b) => a.dias_restantes - b.dias_restantes)
      .slice(0, 6);

    // 8. Actividad de usuarios (MongoDB + PostgreSQL)
    const conteoActividadUsuario = {};
    for (const ev of actividad) {
      const uid = Number(ev.usuario_id);
      if (!conteoActividadUsuario[uid]) {
        const u = mapUsuarios[uid];
        conteoActividadUsuario[uid] = {
          usuario_id: uid,
          nombre: u ? `${u.nombre} ${u.apellidos}` : `Usuario #${uid}`,
          matricula: u ? u.matricula : 'N/A',
          busquedas: 0,
          visitas: 0,
          resenas: 0,
          total_interacciones: 0
        };
      }
      if (ev.tipo === 'busqueda') conteoActividadUsuario[uid].busquedas += 1;
      if (ev.tipo === 'visita') conteoActividadUsuario[uid].visitas += 1;
      conteoActividadUsuario[uid].total_interacciones += 1;
    }

    for (const r of resenas) {
      const uid = Number(r.usuario_id);
      if (!conteoActividadUsuario[uid]) {
        const u = mapUsuarios[uid];
        conteoActividadUsuario[uid] = {
          usuario_id: uid,
          nombre: u ? `${u.nombre} ${u.apellidos}` : `Usuario #${uid}`,
          matricula: u ? u.matricula : 'N/A',
          busquedas: 0,
          visitas: 0,
          resenas: 0,
          total_interacciones: 0
        };
      }
      conteoActividadUsuario[uid].resenas += 1;
      conteoActividadUsuario[uid].total_interacciones += 1;
    }

    const actividad_usuarios = Object.values(conteoActividadUsuario)
      .sort((a, b) => b.total_interacciones - a.total_interacciones)
      .slice(0, 8);

    const eventos_recientes = actividad.slice(0, 15).map((ev) => {
      const u = mapUsuarios[Number(ev.usuario_id)];
      const lib =
        ev.tipo === 'visita' && ev.detalle?.libro_id
          ? mapLibros[Number(ev.detalle.libro_id)]
          : null;
      return {
        ...ev,
        usuario_nombre: u ? `${u.nombre} ${u.apellidos}` : `Usuario #${ev.usuario_id}`,
        usuario_matricula: u ? u.matricula : 'N/A',
        libro_titulo: lib ? lib.titulo : null
      };
    });

    return {
      resumen: {
        total_libros,
        total_ejemplares,
        ejemplares_disponibles,
        ejemplares_prestados,
        ejemplares_mantenimiento,
        ejemplares_baja,
        prestamos_activos,
        prestamos_vencidos,
        prestamos_devueltos,
        total_alumnos,
        total_bibliotecarios,
        total_resenas: resenas.length,
        total_eventos_actividad: actividad.length
      },
      prestamos_por_mes,
      libros_mas_consultados,
      libros_mas_buscados,
      libros_mas_prestados,
      categorias_mas_populares,
      prestamos_recientes,
      prestamos_proximos_vencer,
      alertas_vencidos,
      actividad_usuarios,
      eventos_recientes
    };
  }
};
