import bcrypt from 'bcryptjs';
import { getSupabaseClient } from '../../config/supabase.js';
import { AppError } from '../../utils/errors.js';
import { obtenerFechaHoyISO, evaluarVencimientoPrestamo } from '../../utils/dates.js';

function sanitizarUsuarioPublico(u) {
  if (!u) return null;
  const { password_hash, ...resto } = u;
  return resto;
}

function parsearIdPositivo(id, lanzarSiInvalido = false) {
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) {
    if (lanzarSiInvalido) {
      throw new AppError('Identificador numérico inválido.', 400, 'ID_INVALIDO');
    }
    return null;
  }
  return num;
}

function asegurarSinError(error, statusPorDefecto = 500) {
  if (error) {
    throw new AppError(error.message, statusPorDefecto, 'DB_ERROR');
  }
}

export const postgresRelationalRepository = {
  // ---------------- USUARIOS ----------------
  async buscarUsuarioPorCredencial(identificador) {
    const supabase = getSupabaseClient();
    const limpio = String(identificador || '').trim();
    if (!limpio || limpio.includes('*')) return null;

    const patron = limpio.replace(/[\\%_]/g, '\\$&');

    // Buscar primero por correo electrónico (case-insensitive)
    const { data: porCorreo, error: errCorreo } = await supabase
      .from('usuarios')
      .select('*')
      .ilike('correo', patron)
      .limit(1)
      .maybeSingle();

    asegurarSinError(errCorreo, 500);
    if (porCorreo && String(porCorreo.correo).toLowerCase() === limpio.toLowerCase()) {
      return porCorreo;
    }

    // Si no coincide con correo, buscar por matrícula (case-insensitive)
    const { data: porMatricula, error: errMatricula } = await supabase
      .from('usuarios')
      .select('*')
      .ilike('matricula', patron)
      .limit(1)
      .maybeSingle();

    asegurarSinError(errMatricula, 500);
    if (porMatricula && String(porMatricula.matricula).toLowerCase() === limpio.toLowerCase()) {
      return porMatricula;
    }

    return null;
  },

  async obtenerUsuarioPorId(id) {
    const numId = parsearIdPositivo(id, false);
    if (!numId) return null;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', numId)
      .maybeSingle();

    asegurarSinError(error, 500);
    return sanitizarUsuarioPublico(data);
  },

  async obtenerUsuarioConHashPorId(id) {
    const numId = parsearIdPositivo(id, false);
    if (!numId) return null;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', numId)
      .maybeSingle();

    asegurarSinError(error, 500);
    return data || null;
  },

  async listarUsuarios(filtros = {}) {
    const supabase = getSupabaseClient();
    let query = supabase.from('usuarios').select('*').order('id', { ascending: true });

    if (filtros.rol) query = query.eq('rol', filtros.rol);
    if (filtros.activo !== undefined && filtros.activo !== '') {
      query = query.eq('activo', String(filtros.activo) === 'true');
    }

    const [{ data: usuarios, error }, { data: prestamosActivos, error: errPrestamos }] =
      await Promise.all([
        query,
        supabase.from('prestamos').select('usuario_id').eq('estado', 'activo')
      ]);

    asegurarSinError(error, 500);
    asegurarSinError(errPrestamos, 500);

    const conteoPorUsuario = {};
    for (const p of prestamosActivos || []) {
      conteoPorUsuario[p.usuario_id] = (conteoPorUsuario[p.usuario_id] || 0) + 1;
    }

    let resultado = (usuarios || []).map((u) => ({
      ...sanitizarUsuarioPublico(u),
      prestamos_activos: conteoPorUsuario[u.id] || 0
    }));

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

    return resultado;
  },

  async crearUsuario(datos) {
    const supabase = getSupabaseClient();
    const password_hash = bcrypt.hashSync(datos.password || 'Biblio2026!', 10);

    const { data, error } = await supabase
      .from('usuarios')
      .insert([
        {
          matricula: datos.matricula,
          nombre: datos.nombre,
          apellidos: datos.apellidos,
          correo: datos.correo,
          rol: datos.rol || 'alumno',
          activo: datos.activo !== undefined ? Boolean(datos.activo) : true,
          password_hash
        }
      ])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError('La matrícula o el correo ya están registrados.', 409, 'DUPLICADO_USUARIO');
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }

    return sanitizarUsuarioPublico(data);
  },

  async actualizarUsuario(id, datos) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const payload = {};
    if (datos.matricula !== undefined) payload.matricula = datos.matricula;
    if (datos.nombre !== undefined) payload.nombre = datos.nombre;
    if (datos.apellidos !== undefined) payload.apellidos = datos.apellidos;
    if (datos.correo !== undefined) payload.correo = datos.correo;
    if (datos.rol !== undefined) payload.rol = datos.rol;
    if (datos.activo !== undefined) payload.activo = Boolean(datos.activo);
    if (datos.password) payload.password_hash = bcrypt.hashSync(datos.password, 10);

    if (Object.keys(payload).length === 0) {
      const actual = await this.obtenerUsuarioPorId(numId);
      if (!actual) throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
      return actual;
    }

    const { data, error } = await supabase
      .from('usuarios')
      .update(payload)
      .eq('id', numId)
      .select('*')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
      }
      if (error.code === '23505') {
        throw new AppError('La matrícula o el correo ya pertenecen a otro usuario.', 409, 'DUPLICADO_USUARIO');
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }

    return sanitizarUsuarioPublico(data);
  },

  // ---------------- CATEGORÍAS ----------------
  async listarCategorias() {
    const supabase = getSupabaseClient();
    const [{ data: categorias, error }, { data: libros, error: errLibros }] = await Promise.all([
      supabase.from('categorias').select('*').order('nombre', { ascending: true }),
      supabase.from('libros').select('categoria_id')
    ]);

    asegurarSinError(error, 500);
    asegurarSinError(errLibros, 500);

    const conteo = {};
    for (const l of libros || []) {
      conteo[l.categoria_id] = (conteo[l.categoria_id] || 0) + 1;
    }

    return (categorias || []).map((c) => ({
      ...c,
      total_libros: conteo[c.id] || 0
    }));
  },

  async crearCategoria(nombre) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('categorias')
      .insert([{ nombre }])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(`La categoría "${nombre}" ya existe.`, 409, 'DUPLICADO_CATEGORIA');
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }
    return { ...data, total_libros: 0 };
  },

  async actualizarCategoria(id, nombre) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('categorias')
      .update({ nombre })
      .eq('id', numId)
      .select('*')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
      }
      if (error.code === '23505') {
        throw new AppError(`Ya existe otra categoría con el nombre "${nombre}".`, 409, 'DUPLICADO_CATEGORIA');
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }

    const { count, error: errCount } = await supabase
      .from('libros')
      .select('id', { count: 'exact', head: true })
      .eq('categoria_id', numId);

    asegurarSinError(errCount, 500);
    return { ...data, total_libros: count || 0 };
  },

  async eliminarCategoria(id) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const { count, error: errCount } = await supabase
      .from('libros')
      .select('id', { count: 'exact', head: true })
      .eq('categoria_id', numId);

    asegurarSinError(errCount, 500);
    if (count > 0) {
      throw new AppError(
        `No se puede eliminar la categoría porque tiene ${count} libro(s) asociado(s).`,
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    const { data, error } = await supabase
      .from('categorias')
      .delete()
      .eq('id', numId)
      .select('id');
    if (error) {
      if (error.code === '23503') {
        throw new AppError(
          'No se puede eliminar la categoría porque tiene libros asociados.',
          409,
          'RESTRICCION_INTEGRIDAD'
        );
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }
    if (!data || data.length === 0) {
      throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
    }
    return true;
  },

  // ---------------- AUTORES ----------------
  async listarAutores() {
    const supabase = getSupabaseClient();
    const [{ data: autores, error }, { data: rels, error: errRels }] = await Promise.all([
      supabase.from('autores').select('*').order('nombre', { ascending: true }),
      supabase.from('libros_autores').select('autor_id')
    ]);

    asegurarSinError(error, 500);
    asegurarSinError(errRels, 500);

    const conteo = {};
    for (const r of rels || []) {
      conteo[r.autor_id] = (conteo[r.autor_id] || 0) + 1;
    }

    return (autores || []).map((a) => ({
      ...a,
      total_libros: conteo[a.id] || 0
    }));
  },

  async crearAutor(nombre) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('autores')
      .insert([{ nombre }])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(`El autor "${nombre}" ya se encuentra registrado.`, 409, 'DUPLICADO_AUTOR');
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }
    return { ...data, total_libros: 0 };
  },

  async actualizarAutor(id, nombre) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('autores')
      .update({ nombre })
      .eq('id', numId)
      .select('*')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
      }
      if (error.code === '23505') {
        throw new AppError(`Ya existe otro autor con el nombre "${nombre}".`, 409, 'DUPLICADO_AUTOR');
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }

    const { count, error: errCount } = await supabase
      .from('libros_autores')
      .select('libro_id', { count: 'exact', head: true })
      .eq('autor_id', numId);

    asegurarSinError(errCount, 500);
    return { ...data, total_libros: count || 0 };
  },

  async eliminarAutor(id) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const { count, error: errCount } = await supabase
      .from('libros_autores')
      .select('libro_id', { count: 'exact', head: true })
      .eq('autor_id', numId);

    asegurarSinError(errCount, 500);
    if (count > 0) {
      throw new AppError(
        `No se puede eliminar el autor porque está vinculado a ${count} libro(s).`,
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    const { data, error } = await supabase
      .from('autores')
      .delete()
      .eq('id', numId)
      .select('id');
    if (error) {
      if (error.code === '23503') {
        throw new AppError(
          'No se puede eliminar el autor porque está vinculado a libros registrados.',
          409,
          'RESTRICCION_INTEGRIDAD'
        );
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }
    if (!data || data.length === 0) {
      throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
    }
    return true;
  },

  // ---------------- LIBROS ----------------
  async listarLibros(filtros = {}) {
    const supabase = getSupabaseClient();
    const [
      { data: libros, error: errLibros },
      { data: categorias, error: errCats },
      { data: autores, error: errAuts },
      { data: librosAutores, error: errRel },
      { data: ejemplares, error: errEj }
    ] = await Promise.all([
      supabase.from('libros').select('*').order('id', { ascending: true }),
      supabase.from('categorias').select('*'),
      supabase.from('autores').select('*'),
      supabase.from('libros_autores').select('*'),
      supabase.from('ejemplares').select('*')
    ]);

    asegurarSinError(errLibros || errCats || errAuts || errRel || errEj, 500);

    const mapCat = Object.fromEntries((categorias || []).map((c) => [Number(c.id), c]));
    const mapAut = Object.fromEntries((autores || []).map((a) => [Number(a.id), a]));

    let resultado = (libros || []).map((libro) => {
      const cat = mapCat[Number(libro.categoria_id)] || null;
      const auts = (librosAutores || [])
        .filter((la) => Number(la.libro_id) === Number(libro.id))
        .map((la) => mapAut[Number(la.autor_id)])
        .filter(Boolean);
      const ejs = (ejemplares || []).filter((e) => Number(e.libro_id) === Number(libro.id));

      return {
        ...libro,
        categoria: cat,
        categoria_nombre: cat ? cat.nombre : 'Sin categoría',
        autores: auts,
        autores_ids: auts.map((a) => a.id),
        total_ejemplares: ejs.length,
        ejemplares_disponibles: ejs.filter((e) => e.estado === 'disponible').length,
        ejemplares_prestados: ejs.filter((e) => e.estado === 'prestado').length,
        ejemplares_mantenimiento: ejs.filter((e) => e.estado === 'mantenimiento').length,
        ejemplares_baja: ejs.filter((e) => e.estado === 'baja').length
      };
    });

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
    const numId = parsearIdPositivo(id, false);
    if (!numId) return null;

    const supabase = getSupabaseClient();
    const { data: libro, error: errLibro } = await supabase
      .from('libros')
      .select('*')
      .eq('id', numId)
      .maybeSingle();

    asegurarSinError(errLibro, 500);
    if (!libro) return null;

    const [
      { data: categoria, error: errCat },
      { data: rels, error: errRels },
      { data: ejemplares, error: errEj }
    ] = await Promise.all([
      supabase.from('categorias').select('*').eq('id', Number(libro.categoria_id)).maybeSingle(),
      supabase.from('libros_autores').select('autor_id').eq('libro_id', numId),
      supabase.from('ejemplares').select('*').eq('libro_id', numId).order('id', { ascending: true })
    ]);

    asegurarSinError(errCat || errRels || errEj, 500);

    const autorIds = (rels || []).map((r) => Number(r.autor_id));
    let autores = [];
    if (autorIds.length > 0) {
      const { data: auts, error: errAuts } = await supabase
        .from('autores')
        .select('*')
        .in('id', autorIds);
      asegurarSinError(errAuts, 500);
      autores = auts || [];
    }

    const listaEjemplares = ejemplares || [];

    return {
      ...libro,
      categoria: categoria || null,
      categoria_nombre: categoria ? categoria.nombre : 'Sin categoría',
      autores,
      autores_ids: autores.map((a) => a.id),
      total_ejemplares: listaEjemplares.length,
      ejemplares_disponibles: listaEjemplares.filter((e) => e.estado === 'disponible').length,
      ejemplares_prestados: listaEjemplares.filter((e) => e.estado === 'prestado').length,
      ejemplares_mantenimiento: listaEjemplares.filter((e) => e.estado === 'mantenimiento').length,
      ejemplares_baja: listaEjemplares.filter((e) => e.estado === 'baja').length,
      ejemplares: listaEjemplares
    };
  },

  async crearLibro(datos) {
    const supabase = getSupabaseClient();

    const { data: catExiste, error: errCat } = await supabase
      .from('categorias')
      .select('id')
      .eq('id', Number(datos.categoria_id))
      .maybeSingle();
    asegurarSinError(errCat, 500);
    if (!catExiste) {
      throw new AppError('La categoría seleccionada no existe.', 400, 'CATEGORIA_NO_EXISTE');
    }

    if (Array.isArray(datos.autores_ids) && datos.autores_ids.length > 0) {
      const { data: autoresEncontrados, error: errAut } = await supabase
        .from('autores')
        .select('id')
        .in('id', datos.autores_ids.map(Number));
      asegurarSinError(errAut, 500);
      const setAutores = new Set((autoresEncontrados || []).map((a) => Number(a.id)));
      for (const autorId of datos.autores_ids) {
        if (!setAutores.has(Number(autorId))) {
          throw new AppError(`El autor con ID ${autorId} no existe.`, 400, 'AUTOR_NO_EXISTE');
        }
      }
    }

    const { data: nuevoLibro, error } = await supabase
      .from('libros')
      .insert([
        {
          isbn: datos.isbn,
          titulo: datos.titulo,
          editorial: datos.editorial,
          anio_publicacion: datos.anio_publicacion,
          categoria_id: Number(datos.categoria_id)
        }
      ])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(`Ya existe un libro registrado con el ISBN ${datos.isbn}.`, 409, 'DUPLICADO_ISBN');
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }

    if (Array.isArray(datos.autores_ids) && datos.autores_ids.length > 0) {
      const filasAutores = datos.autores_ids.map((autor_id) => ({
        libro_id: nuevoLibro.id,
        autor_id: Number(autor_id)
      }));
      const { error: errAut } = await supabase.from('libros_autores').insert(filasAutores);
      if (errAut) {
        await supabase.from('libros').delete().eq('id', nuevoLibro.id);
        throw new AppError(errAut.message, 400, 'DB_ERROR');
      }
    }

    return this.obtenerLibroPorId(nuevoLibro.id);
  },

  async actualizarLibro(id, datos) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();

    const { data: libroActual, error: errActual } = await supabase
      .from('libros')
      .select('id')
      .eq('id', numId)
      .maybeSingle();
    asegurarSinError(errActual, 500);
    if (!libroActual) {
      throw new AppError('Libro no encontrado.', 404, 'NO_ENCONTRADO');
    }

    if (datos.categoria_id !== undefined) {
      const { data: catExiste, error: errCat } = await supabase
        .from('categorias')
        .select('id')
        .eq('id', Number(datos.categoria_id))
        .maybeSingle();
      asegurarSinError(errCat, 500);
      if (!catExiste) {
        throw new AppError('La categoría seleccionada no existe.', 400, 'CATEGORIA_NO_EXISTE');
      }
    }

    if (Array.isArray(datos.autores_ids) && datos.autores_ids.length > 0) {
      const { data: autoresEncontrados, error: errAut } = await supabase
        .from('autores')
        .select('id')
        .in('id', datos.autores_ids.map(Number));
      asegurarSinError(errAut, 500);
      const setAutores = new Set((autoresEncontrados || []).map((a) => Number(a.id)));
      for (const autorId of datos.autores_ids) {
        if (!setAutores.has(Number(autorId))) {
          throw new AppError(`El autor con ID ${autorId} no existe.`, 400, 'AUTOR_NO_EXISTE');
        }
      }
    }

    const payload = {};
    if (datos.isbn !== undefined) payload.isbn = datos.isbn;
    if (datos.titulo !== undefined) payload.titulo = datos.titulo;
    if (datos.editorial !== undefined) payload.editorial = datos.editorial;
    if (datos.anio_publicacion !== undefined) payload.anio_publicacion = datos.anio_publicacion;
    if (datos.categoria_id !== undefined) payload.categoria_id = Number(datos.categoria_id);

    if (Object.keys(payload).length > 0) {
      const { error } = await supabase.from('libros').update(payload).eq('id', numId);
      if (error) {
        if (error.code === '23505') {
          throw new AppError(`Ya existe otro libro con el ISBN ${datos.isbn}.`, 409, 'DUPLICADO_ISBN');
        }
        throw new AppError(error.message, 400, 'DB_ERROR');
      }
    }

    if (Array.isArray(datos.autores_ids) && datos.autores_ids.length > 0) {
      const { data: relacionesPrevias, error: errPrev } = await supabase
        .from('libros_autores')
        .select('libro_id, autor_id')
        .eq('libro_id', numId);
      asegurarSinError(errPrev, 500);

      const { error: errDel } = await supabase
        .from('libros_autores')
        .delete()
        .eq('libro_id', numId);
      if (errDel) throw new AppError(errDel.message, 400, 'DB_ERROR');

      const filas = datos.autores_ids.map((autor_id) => ({
        libro_id: numId,
        autor_id: Number(autor_id)
      }));
      const { error: errIns } = await supabase.from('libros_autores').insert(filas);
      if (errIns) {
        if (relacionesPrevias && relacionesPrevias.length > 0) {
          await supabase.from('libros_autores').insert(relacionesPrevias);
        }
        throw new AppError(errIns.message, 400, 'DB_ERROR');
      }
    }

    return this.obtenerLibroPorId(numId);
  },

  async eliminarLibro(id) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const { count, error: errCount } = await supabase
      .from('ejemplares')
      .select('id', { count: 'exact', head: true })
      .eq('libro_id', numId);

    asegurarSinError(errCount, 500);
    if (count > 0) {
      throw new AppError(
        `No se puede eliminar el libro porque cuenta con ${count} ejemplar(es) físico(s) registrado(s).`,
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    const { data, error } = await supabase
      .from('libros')
      .delete()
      .eq('id', numId)
      .select('id');
    if (error) {
      if (error.code === '23503') {
        throw new AppError(
          'No se puede eliminar el libro porque cuenta con ejemplares físicos registrados.',
          409,
          'RESTRICCION_INTEGRIDAD'
        );
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }
    if (!data || data.length === 0) {
      throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
    }
    return true;
  },

  // ---------------- EJEMPLARES ----------------
  async listarEjemplaresPorLibro(libroId) {
    const numLibroId = parsearIdPositivo(libroId, true);
    const supabase = getSupabaseClient();
    const { data: libro, error: errLibro } = await supabase
      .from('libros')
      .select('id, titulo')
      .eq('id', numLibroId)
      .maybeSingle();

    asegurarSinError(errLibro, 500);
    if (!libro) {
      throw new AppError('Libro no encontrado.', 404, 'NO_ENCONTRADO');
    }

    const [{ data: ejemplares, error }, prestamosActivos] = await Promise.all([
      supabase
        .from('ejemplares')
        .select('*')
        .eq('libro_id', numLibroId)
        .order('id', { ascending: true }),
      this.listarPrestamos({ estado: 'activo' })
    ]);

    asegurarSinError(error, 500);

    const mapPrestamoActivo = Object.fromEntries(
      (prestamosActivos || []).map((p) => [Number(p.ejemplar_id), p])
    );

    return (ejemplares || []).map((e) => ({
      ...e,
      libro_titulo: libro.titulo,
      prestamo_activo: mapPrestamoActivo[Number(e.id)] || null
    }));
  },

  async listarTodosEjemplares(filtros = {}) {
    const supabase = getSupabaseClient();
    const [
      { data: ejemplares, error },
      { data: libros, error: errLibros },
      prestamosActivos
    ] = await Promise.all([
      supabase.from('ejemplares').select('*').order('id', { ascending: true }),
      supabase.from('libros').select('id, titulo, isbn'),
      this.listarPrestamos({ estado: 'activo' })
    ]);

    asegurarSinError(error || errLibros, 500);
    const mapLibros = Object.fromEntries((libros || []).map((l) => [Number(l.id), l]));
    const mapPrestamoActivo = Object.fromEntries(
      (prestamosActivos || []).map((p) => [Number(p.ejemplar_id), p])
    );

    let lista = (ejemplares || []).map((e) => ({
      ...e,
      libro_titulo: mapLibros[Number(e.libro_id)]?.titulo || 'Desconocido',
      libro_isbn: mapLibros[Number(e.libro_id)]?.isbn || null,
      prestamo_activo: mapPrestamoActivo[Number(e.id)] || null
    }));

    if (filtros.libro_id) lista = lista.filter((e) => Number(e.libro_id) === Number(filtros.libro_id));
    if (filtros.estado) lista = lista.filter((e) => e.estado === filtros.estado);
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

    const supabase = getSupabaseClient();
    const { data: libro, error: errLibro } = await supabase
      .from('libros')
      .select('id, titulo')
      .eq('id', Number(datos.libro_id))
      .maybeSingle();

    asegurarSinError(errLibro, 500);
    if (!libro) {
      throw new AppError('El libro asociado no existe.', 404, 'LIBRO_NO_EXISTE');
    }

    const { data, error } = await supabase
      .from('ejemplares')
      .insert([
        {
          libro_id: Number(datos.libro_id),
          codigo_inventario: datos.codigo_inventario.toUpperCase(),
          estado: datos.estado || 'disponible'
        }
      ])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(
          `El código de inventario "${datos.codigo_inventario}" ya existe.`,
          409,
          'DUPLICADO_CODIGO_INVENTARIO'
        );
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }

    return {
      ...data,
      libro_titulo: libro.titulo
    };
  },

  async actualizarEjemplar(id, datos) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const { data: actual, error: errActual } = await supabase
      .from('ejemplares')
      .select('*')
      .eq('id', numId)
      .maybeSingle();

    asegurarSinError(errActual, 500);
    if (!actual) {
      throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
    }

    if (datos.estado) {
      const { count: prestamosActivos, error: errActivos } = await supabase
        .from('prestamos')
        .select('id', { count: 'exact', head: true })
        .eq('ejemplar_id', numId)
        .eq('estado', 'activo');

      asegurarSinError(errActivos, 500);

      if (datos.estado !== 'prestado' && prestamosActivos > 0) {
        throw new AppError(
          'No se puede cambiar manualmente el estado de un ejemplar que tiene un préstamo activo. Registre primero su devolución.',
          409,
          'EJEMPLAR_EN_PRESTAMO_ACTIVO'
        );
      }

      if (datos.estado === 'prestado' && (!prestamosActivos || prestamosActivos === 0)) {
        throw new AppError(
          'No se puede asignar manualmente el estado "prestado" sin registrar un préstamo activo.',
          409,
          'ESTADO_PRESTADO_MANUAL_NO_PERMITIDO'
        );
      }
    }

    const payload = {};
    if (datos.codigo_inventario) payload.codigo_inventario = datos.codigo_inventario.toUpperCase();
    if (datos.estado) payload.estado = datos.estado;

    if (Object.keys(payload).length === 0) {
      return actual;
    }

    const { data, error } = await supabase
      .from('ejemplares')
      .update(payload)
      .eq('id', numId)
      .select('*')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
      }
      if (error.code === '23505') {
        throw new AppError(
          `El código de inventario "${datos.codigo_inventario}" ya existe.`,
          409,
          'DUPLICADO_CODIGO_INVENTARIO'
        );
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }
    return data;
  },

  async eliminarEjemplar(id) {
    const numId = parsearIdPositivo(id, true);
    const supabase = getSupabaseClient();
    const { count, error: errCount } = await supabase
      .from('prestamos')
      .select('id', { count: 'exact', head: true })
      .eq('ejemplar_id', numId);

    asegurarSinError(errCount, 500);
    if (count > 0) {
      throw new AppError(
        'No se puede eliminar el ejemplar porque tiene préstamos registrados. Cambie su estado a "baja".',
        409,
        'RESTRICCION_INTEGRIDAD'
      );
    }

    const { data, error } = await supabase
      .from('ejemplares')
      .delete()
      .eq('id', numId)
      .select('id');
    if (error) {
      if (error.code === '23503') {
        throw new AppError(
          'No se puede eliminar el ejemplar porque tiene préstamos registrados. Cambie su estado a "baja".',
          409,
          'RESTRICCION_INTEGRIDAD'
        );
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }
    if (!data || data.length === 0) {
      throw new AppError('Registro no encontrado.', 404, 'NO_ENCONTRADO');
    }
    return true;
  },

  // ---------------- PRÉSTAMOS ----------------
  async obtenerPrestamoPorId(id) {
    const numId = parsearIdPositivo(id, false);
    if (!numId) return null;

    const supabase = getSupabaseClient();
    const { data: p, error: errP } = await supabase
      .from('prestamos')
      .select('*')
      .eq('id', numId)
      .maybeSingle();

    asegurarSinError(errP, 500);
    if (!p) return null;

    const [{ data: usuario, error: errU }, { data: ejemplar, error: errE }] = await Promise.all([
      supabase
        .from('usuarios')
        .select('id, matricula, nombre, apellidos, correo, rol, activo')
        .eq('id', Number(p.usuario_id))
        .maybeSingle(),
      supabase.from('ejemplares').select('*').eq('id', Number(p.ejemplar_id)).maybeSingle()
    ]);

    asegurarSinError(errU || errE, 500);

    let libro = null;
    if (ejemplar) {
      const { data: lib, error: errL } = await supabase
        .from('libros')
        .select('*')
        .eq('id', Number(ejemplar.libro_id))
        .maybeSingle();
      asegurarSinError(errL, 500);

      if (lib) {
        const { data: cat, error: errC } = await supabase
          .from('categorias')
          .select('nombre')
          .eq('id', Number(lib.categoria_id))
          .maybeSingle();
        asegurarSinError(errC, 500);
        libro = { ...lib, categoria_nombre: cat ? cat.nombre : '' };
      }
    }

    return evaluarVencimientoPrestamo({
      ...p,
      usuario: usuario || null,
      ejemplar: ejemplar || null,
      libro
    });
  },

  async crearPrestamo({ usuario_id, ejemplar_id, fecha_prestamo, fecha_limite }) {
    const supabase = getSupabaseClient();

    const { data: usuario, error: errUsr } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', Number(usuario_id))
      .maybeSingle();

    asegurarSinError(errUsr, 500);
    if (!usuario) throw new AppError('El usuario no existe.', 404, 'USUARIO_NO_EXISTE');
    if (!usuario.activo) {
      throw new AppError('No se permiten préstamos a usuarios inactivos.', 409, 'USUARIO_INACTIVO');
    }

    const { data: ejemplar, error: errEjCheck } = await supabase
      .from('ejemplares')
      .select('*')
      .eq('id', Number(ejemplar_id))
      .maybeSingle();

    asegurarSinError(errEjCheck, 500);
    if (!ejemplar) throw new AppError('El ejemplar no existe.', 404, 'EJEMPLAR_NO_EXISTE');
    if (ejemplar.estado !== 'disponible') {
      throw new AppError(
        `El ejemplar ${ejemplar.codigo_inventario} no está disponible (estado: ${ejemplar.estado}).`,
        409,
        'EJEMPLAR_NO_DISPONIBLE'
      );
    }

    const { data: nuevoPrestamo, error } = await supabase
      .from('prestamos')
      .insert([
        {
          usuario_id: Number(usuario_id),
          ejemplar_id: Number(ejemplar_id),
          fecha_prestamo,
          fecha_limite,
          fecha_devolucion: null,
          estado: 'activo'
        }
      ])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError(
          'Restricción PostgreSQL UNIQUE: El ejemplar ya tiene un préstamo activo.',
          409,
          'EJEMPLAR_PRESTAMO_ACTIVO_DUPLICADO'
        );
      }
      throw new AppError(error.message, 400, 'DB_ERROR');
    }

    const { data: ejemplarActualizado, error: errEj } = await supabase
      .from('ejemplares')
      .update({ estado: 'prestado' })
      .eq('id', Number(ejemplar_id))
      .eq('estado', 'disponible')
      .select('id');

    if (errEj || !ejemplarActualizado || ejemplarActualizado.length === 0) {
      await supabase.from('prestamos').delete().eq('id', nuevoPrestamo.id);
      if (errEj) throw new AppError(errEj.message, 500, 'DB_ERROR');
      throw new AppError(
        'El ejemplar dejó de estar disponible antes de completar el préstamo.',
        409,
        'EJEMPLAR_NO_DISPONIBLE'
      );
    }

    return this.obtenerPrestamoPorId(nuevoPrestamo.id);
  },

  async registrarDevolucion(prestamoId, fechaDevolucionOpcional = null) {
    const numId = parsearIdPositivo(prestamoId, true);
    const supabase = getSupabaseClient();
    const { data: prestamo, error: errPrest } = await supabase
      .from('prestamos')
      .select('*')
      .eq('id', numId)
      .maybeSingle();

    asegurarSinError(errPrest, 500);
    if (!prestamo) throw new AppError('Préstamo no encontrado.', 404, 'PRESTAMO_NO_ENCONTRADO');
    if (prestamo.estado === 'devuelto' || prestamo.fecha_devolucion !== null) {
      throw new AppError('No se permite devolver dos veces el mismo préstamo.', 409, 'PRESTAMO_YA_DEVUELTO');
    }

    const fechaReal = fechaDevolucionOpcional || obtenerFechaHoyISO();
    const { data: actualizado, error } = await supabase
      .from('prestamos')
      .update({ fecha_devolucion: fechaReal, estado: 'devuelto' })
      .eq('id', numId)
      .eq('estado', 'activo')
      .is('fecha_devolucion', null)
      .select('id');

    if (error) throw new AppError(error.message, 400, 'DB_ERROR');
    if (!actualizado || actualizado.length === 0) {
      throw new AppError('No se permite devolver dos veces el mismo préstamo.', 409, 'PRESTAMO_YA_DEVUELTO');
    }

    const { error: errEj } = await supabase
      .from('ejemplares')
      .update({ estado: 'disponible' })
      .eq('id', Number(prestamo.ejemplar_id))
      .eq('estado', 'prestado');

    if (errEj) {
      await supabase
        .from('prestamos')
        .update({ fecha_devolucion: null, estado: 'activo' })
        .eq('id', numId);
      throw new AppError(errEj.message, 500, 'DB_ERROR');
    }

    return this.obtenerPrestamoPorId(numId);
  },

  async listarPrestamos(filtros = {}) {
    const supabase = getSupabaseClient();
    let queryPrestamos = supabase.from('prestamos').select('*').order('id', { ascending: false });

    if (filtros.estado) queryPrestamos = queryPrestamos.eq('estado', filtros.estado);
    if (filtros.usuario_id) {
      const uid = parsearIdPositivo(filtros.usuario_id, true);
      queryPrestamos = queryPrestamos.eq('usuario_id', uid);
    }

    const [
      { data: prestamos, error },
      { data: usuarios, error: errUsr },
      { data: ejemplares, error: errEj },
      { data: libros, error: errLib },
      { data: categorias, error: errCat }
    ] = await Promise.all([
      queryPrestamos,
      supabase.from('usuarios').select('id, matricula, nombre, apellidos, correo, rol, activo'),
      supabase.from('ejemplares').select('*'),
      supabase.from('libros').select('*'),
      supabase.from('categorias').select('*')
    ]);

    asegurarSinError(error || errUsr || errEj || errLib || errCat, 500);

    const mapUsuarios = Object.fromEntries((usuarios || []).map((u) => [Number(u.id), u]));
    const mapEjemplares = Object.fromEntries((ejemplares || []).map((e) => [Number(e.id), e]));
    const mapLibros = Object.fromEntries((libros || []).map((l) => [Number(l.id), l]));
    const mapCategorias = Object.fromEntries((categorias || []).map((c) => [Number(c.id), c]));

    let lista = (prestamos || []).map((p) => {
      const usuario = mapUsuarios[Number(p.usuario_id)] || null;
      const ejemplar = mapEjemplares[Number(p.ejemplar_id)] || null;
      const libro = ejemplar ? mapLibros[Number(ejemplar.libro_id)] || null : null;
      const categoria = libro ? mapCategorias[Number(libro.categoria_id)] || null : null;

      return evaluarVencimientoPrestamo({
        ...p,
        usuario,
        ejemplar,
        libro: libro
          ? {
              ...libro,
              categoria_nombre: categoria ? categoria.nombre : ''
            }
          : null
      });
    });

    if (filtros.vencidos === 'true') lista = lista.filter((p) => p.vencido);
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

    return lista;
  },

  async listarPrestamosVencidos() {
    const todos = await this.listarPrestamos({ estado: 'activo', vencidos: 'true' });
    return todos.sort((a, b) => b.dias_retraso - a.dias_retraso);
  },

  async listarPrestamosPorUsuario(usuarioId) {
    const numId = parsearIdPositivo(usuarioId, true);
    const usuario = await this.obtenerUsuarioPorId(numId);
    if (!usuario) throw new AppError('Usuario no encontrado.', 404, 'USUARIO_NO_EXISTE');
    return this.listarPrestamos({ usuario_id: numId });
  }
};
