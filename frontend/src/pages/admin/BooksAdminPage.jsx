import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  BookOpen,
  Layers,
  X,
  Star,
  Check
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';

export default function BooksAdminPage() {
  const { notify } = useToast();
  const [libros, setLibros] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [autores, setAutores] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Filtros y paginación
  const [busqueda, setBusqueda] = useState('');
  const [isbnFiltro, setIsbnFiltro] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [autorFiltro, setAutorFiltro] = useState('');
  const [pagina, setPagina] = useState(1);
  const [paginacion, setPaginacion] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });

  // Modal Crear / Editar Libro
  const [modalAbierto, setModalAbierto] = useState(false);
  const [libroEditando, setLibroEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({
    isbn: '',
    titulo: '',
    editorial: '',
    anio_publicacion: '',
    categoria_id: '',
    autores_ids: []
  });

  // Creación rápida de autor/categoría dentro del modal
  const [nuevoAutorRapido, setNuevoAutorRapido] = useState('');
  const [nuevaCategoriaRapida, setNuevaCategoriaRapida] = useState('');

  // Modal Detalle y Ejemplares del Libro
  const [libroDetalle, setLibroDetalle] = useState(null);
  const [nuevoCodigoEjemplar, setNuevoCodigoEjemplar] = useState('');

  // Confirmar eliminación
  const [libroAEliminar, setLibroAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargarCatalogosBase = useCallback(async () => {
    try {
      const [resCat, resAut] = await Promise.all([
        api.categorias.listar(),
        api.autores.listar()
      ]);
      setCategorias(resCat.datos || []);
      setAutores(resAut.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [notify]);

  const cargarLibros = useCallback(async () => {
    setCargando(true);
    try {
      const res = await api.libros.listar({
        titulo: busqueda,
        isbn: isbnFiltro,
        categoria_id: categoriaFiltro,
        autor_id: autorFiltro,
        page: pagina
      });
      setLibros(res.datos || []);
      if (res.paginacion) {
        setPaginacion(res.paginacion);
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [busqueda, isbnFiltro, categoriaFiltro, autorFiltro, pagina, notify]);

  useEffect(() => {
    cargarCatalogosBase();
  }, [cargarCatalogosBase]);

  useEffect(() => {
    cargarLibros();
  }, [cargarLibros]);

  const abrirModalNuevo = () => {
    setLibroEditando(null);
    setForm({
      isbn: '',
      titulo: '',
      editorial: '',
      anio_publicacion: new Date().getFullYear(),
      categoria_id: categorias[0]?.id || '',
      autores_ids: autores[0] ? [autores[0].id] : []
    });
    setModalAbierto(true);
  };

  const abrirModalEditar = (libro) => {
    setLibroEditando(libro);
    setForm({
      isbn: libro.isbn || '',
      titulo: libro.titulo || '',
      editorial: libro.editorial || '',
      anio_publicacion: libro.anio_publicacion || '',
      categoria_id: libro.categoria_id || '',
      autores_ids: libro.autores_ids || (libro.autores || []).map((a) => a.id)
    });
    setModalAbierto(true);
  };

  const toggleAutorEnFormulario = (autorId) => {
    const idNum = Number(autorId);
    setForm((prev) => {
      const existe = prev.autores_ids.includes(idNum);
      return {
        ...prev,
        autores_ids: existe
          ? prev.autores_ids.filter((id) => id !== idNum)
          : [...prev.autores_ids, idNum]
      };
    });
  };

  const handleAgregarAutorRapido = async () => {
    if (!nuevoAutorRapido.trim()) return;
    try {
      const res = await api.autores.crear(nuevoAutorRapido.trim());
      const creado = res.datos;
      setAutores((prev) => [...prev, creado]);
      setForm((prev) => ({
        ...prev,
        autores_ids: [...prev.autores_ids, creado.id]
      }));
      setNuevoAutorRapido('');
      notify(`Autor "${creado.nombre}" registrado y asignado.`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleAgregarCategoriaRapida = async () => {
    if (!nuevaCategoriaRapida.trim()) return;
    try {
      const res = await api.categorias.crear(nuevaCategoriaRapida.trim());
      const creada = res.datos;
      setCategorias((prev) => [...prev, creada]);
      setForm((prev) => ({ ...prev, categoria_id: creada.id }));
      setNuevaCategoriaRapida('');
      notify(`Categoría "${creada.nombre}" registrada y seleccionada.`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleGuardarLibro = async (e) => {
    e.preventDefault();
    if (!form.categoria_id) {
      notify('Debe seleccionar una clasificación temática.', 'warning', 'Validación');
      return;
    }
    if (!Array.isArray(form.autores_ids) || form.autores_ids.length === 0) {
      notify('Debe asignar al menos un autor a la obra.', 'warning', 'Validación');
      return;
    }
    setGuardando(true);
    try {
      if (libroEditando) {
        await api.libros.actualizar(libroEditando.id, form);
        notify('Ficha bibliográfica actualizada.', 'success');
      } else {
        await api.libros.crear(form);
        notify('Obra registrada en el catálogo.', 'success');
      }
      setModalAbierto(false);
      cargarLibros();
    } catch (err) {
      notify(err.message, 'error', 'Error de validación');
    } finally {
      setGuardando(false);
    }
  };

  const handleConfirmarEliminar = async () => {
    if (!libroAEliminar) return;
    setEliminando(true);
    try {
      await api.libros.eliminar(libroAEliminar.id);
      notify('Registro bibliográfico eliminado.', 'success');
      setLibroAEliminar(null);
      cargarLibros();
    } catch (err) {
      notify(err.message, 'error', 'Restricción de integridad');
      setLibroAEliminar(null);
    } finally {
      setEliminando(false);
    }
  };

  const abrirDetalleLibro = async (id) => {
    try {
      const res = await api.libros.obtenerDetalle(id);
      const existentes = new Set(
        (res.datos.ejemplares || []).map((e) => String(e.codigo_inventario).toUpperCase())
      );
      let consecutivo = (res.datos.ejemplares?.length || 0) + 1;
      let sugerido = `INV-${id}-${String(consecutivo).padStart(3, '0')}`;
      while (existentes.has(sugerido.toUpperCase())) {
        consecutivo += 1;
        sugerido = `INV-${id}-${String(consecutivo).padStart(3, '0')}`;
      }
      setLibroDetalle(res.datos);
      setNuevoCodigoEjemplar(sugerido);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCrearEjemplarDesdeDetalle = async (e) => {
    e.preventDefault();
    if (!libroDetalle || !nuevoCodigoEjemplar.trim()) return;
    try {
      await api.ejemplares.crear({
        libro_id: libroDetalle.id,
        codigo_inventario: nuevoCodigoEjemplar.trim().toUpperCase(),
        estado: 'disponible'
      });
      notify('Ejemplar físico dado de alta.', 'success');
      await abrirDetalleLibro(libroDetalle.id);
      cargarLibros();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado Formal */}
      <div className="bg-white border border-slate-300 border-t-4 border-t-[#1b2a4a] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
            Procesos Técnicos · Catalogación
          </p>
          <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Catálogo Bibliográfico General
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Administración de títulos, asignación normalizada de autores (1FN) y control de
            existencias.
          </p>
        </div>
        <button
          type="button"
          onClick={abrirModalNuevo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Registrar Nueva Obra
        </button>
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <div className="bg-white rounded-sm border border-slate-300 p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPagina(1);
            }}
            placeholder="Filtrar por título..."
            className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-slate-300 text-xs focus:outline-none focus:border-[#1b2a4a]"
          />
        </div>

        <div>
          <input
            type="text"
            value={isbnFiltro}
            onChange={(e) => {
              setIsbnFiltro(e.target.value);
              setPagina(1);
            }}
            placeholder="Filtrar por ISBN..."
            className="w-full px-3 py-1.5 rounded-sm border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#1b2a4a]"
          />
        </div>

        <div>
          <select
            value={categoriaFiltro}
            onChange={(e) => {
              setCategoriaFiltro(e.target.value);
              setPagina(1);
            }}
            className="w-full px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#1b2a4a]"
          >
            <option value="">Todas las clasificaciones</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={autorFiltro}
            onChange={(e) => {
              setAutorFiltro(e.target.value);
              setPagina(1);
            }}
            className="w-full px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#1b2a4a]"
          >
            <option value="">Todos los autores</option>
            {autores.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Libros */}
      <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
        {cargando ? (
          <div className="py-16 text-center text-sm text-slate-600">Cargando catálogo...</div>
        ) : libros.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800">Sin registros bibliográficos</p>
            <p className="text-xs text-slate-500">
              Modifique los criterios de filtrado o registre una nueva obra.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider border-b border-slate-300">
                  <th className="py-3 px-4 font-semibold">ID / ISBN</th>
                  <th className="py-3 px-4 font-semibold">Título y Pie de Imprenta</th>
                  <th className="py-3 px-4 font-semibold">Autor(es)</th>
                  <th className="py-3 px-4 font-semibold">Clasificación</th>
                  <th className="py-3 px-4 font-semibold text-center">Existencias</th>
                  <th className="py-3 px-4 font-semibold text-right">Operaciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {libros.map((libro) => (
                  <tr key={libro.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-900">#{libro.id}</span>
                      <p className="font-mono text-[11px] text-slate-500">
                        {libro.isbn || 'S/ISBN'}
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-serif-institucional font-bold text-slate-900 text-sm leading-snug">
                        {libro.titulo}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5 font-mono">
                        {libro.editorial || 'Editorial N/D'} · {libro.anio_publicacion || 'S/A'}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(libro.autores || []).map((a) => (
                          <span
                            key={a.id}
                            className="px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-800 text-[11px]"
                          >
                            {a.nombre}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-[11px] uppercase">
                        {libro.categoria_nombre}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-sm text-[11px] font-mono font-semibold bg-emerald-50 border border-emerald-300 text-emerald-900">
                        {libro.ejemplares_disponibles} disp. / {libro.total_ejemplares} tot.
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => abrirDetalleLibro(libro.id)}
                          title="Ver ficha y ejemplares"
                          className="p-1.5 rounded-sm text-[#1b2a4a] hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirModalEditar(libro)}
                          title="Editar registro"
                          className="p-1.5 rounded-sm text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setLibroAEliminar(libro)}
                          title="Eliminar registro"
                          className="p-1.5 rounded-sm text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {paginacion.totalPages > 1 && (
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-300 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-mono">
                  Página <strong>{paginacion.page}</strong> de{' '}
                  <strong>{paginacion.totalPages}</strong> ({paginacion.total} registros)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={paginacion.page <= 1}
                    onClick={() => setPagina((p) => Math.max(1, p - 1))}
                    className="px-3 py-1 rounded-sm border border-slate-300 bg-white text-slate-700 font-semibold disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={paginacion.page >= paginacion.totalPages}
                    onClick={() => setPagina((p) => Math.min(paginacion.totalPages, p + 1))}
                    className="px-3 py-1 rounded-sm border border-slate-300 bg-white text-slate-700 font-semibold disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Registrar / Editar Libro */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-sm border border-slate-300 shadow-lg max-w-2xl w-full overflow-hidden my-8">
            <div className="px-6 py-3.5 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
              <h3 className="font-serif-institucional font-bold text-slate-900 text-sm">
                {libroEditando
                  ? `Edición de Ficha Bibliográfica #${libroEditando.id}`
                  : 'Alta de Nueva Obra Bibliográfica'}
              </h3>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="text-slate-500 hover:text-slate-800 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGuardarLibro} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Título de la Obra *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={form.titulo}
                    onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                    placeholder="Ej. Sistemas de Bases de Datos"
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    ISBN (10 o 13 dígitos)
                  </label>
                  <input
                    type="text"
                    maxLength={17}
                    value={form.isbn}
                    onChange={(e) =>
                      setForm({ ...form, isbn: e.target.value.replace(/[^0-9]/g, '').slice(0, 13) })
                    }
                    placeholder="9780132350884"
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#1b2a4a]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Editorial
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={form.editorial}
                    onChange={(e) => setForm({ ...form, editorial: e.target.value })}
                    placeholder="Pearson / McGraw-Hill"
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Año de Publicación
                  </label>
                  <input
                    type="number"
                    min={1450}
                    max={new Date().getFullYear() + 1}
                    value={form.anio_publicacion}
                    onChange={(e) => setForm({ ...form, anio_publicacion: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#1b2a4a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Clasificación *
                  </label>
                  <select
                    required
                    value={form.categoria_id}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        categoria_id: e.target.value ? Number(e.target.value) : ''
                      })
                    }
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#1b2a4a]"
                  >
                    <option value="">Seleccionar...</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Crear categoría rápida en línea */}
              <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-sm border border-slate-300">
                <input
                  type="text"
                  maxLength={60}
                  value={nuevaCategoriaRapida}
                  onChange={(e) => setNuevaCategoriaRapida(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAgregarCategoriaRapida();
                    }
                  }}
                  placeholder="Nueva clasificación temática..."
                  className="flex-1 px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white"
                />
                <button
                  type="button"
                  onClick={handleAgregarCategoriaRapida}
                  className="px-3 py-1.5 rounded-sm bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  + Registrar Clasificación
                </button>
              </div>

              {/* Selección múltiple de Autores */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Autores Asignados * (Relación 1FN)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-3 rounded-sm border border-slate-300 bg-slate-50">
                  {autores.length === 0 ? (
                    <p className="col-span-full text-xs text-slate-500 text-center py-2">
                      No hay autores registrados. Agregue uno con el campo inferior.
                    </p>
                  ) : (
                    autores.map((a) => {
                      const seleccionado = form.autores_ids.includes(Number(a.id));
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => toggleAutorEnFormulario(a.id)}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-sm text-xs font-medium border text-left transition-colors cursor-pointer ${
                            seleccionado
                              ? 'bg-[#1b2a4a] text-white border-[#1b2a4a]'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-xs flex items-center justify-center border border-current shrink-0">
                            {seleccionado && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span className="truncate">{a.nombre}</span>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Crear autor rápido en línea */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    maxLength={120}
                    value={nuevoAutorRapido}
                    onChange={(e) => setNuevoAutorRapido(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAgregarAutorRapido();
                      }
                    }}
                    placeholder="Nombre completo de nuevo autor..."
                    className="flex-1 px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAgregarAutorRapido}
                    className="px-3 py-1.5 rounded-sm bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    + Registrar Autor
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-1.5 rounded-sm border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="px-5 py-1.5 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-50 cursor-pointer"
                >
                  {guardando
                    ? 'Guardando...'
                    : libroEditando
                    ? 'Guardar Cambios'
                    : 'Registrar Obra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detalle del Libro y Ejemplares */}
      {libroDetalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-sm border border-slate-300 shadow-lg max-w-3xl w-full overflow-hidden my-8">
            <div className="px-6 py-3.5 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-slate-600">
                  {libroDetalle.categoria_nombre}
                </span>
                <h3 className="font-serif-institucional font-bold text-slate-900 text-base">
                  {libroDetalle.titulo}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLibroDetalle(null)}
                className="text-slate-500 hover:text-slate-800 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Metadatos */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-sm border border-slate-300 text-xs">
                <div>
                  <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                    ISBN
                  </span>
                  <strong className="font-mono text-slate-900">
                    {libroDetalle.isbn || 'No asignado'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                    Pie de Imprenta
                  </span>
                  <strong className="text-slate-900">
                    {libroDetalle.editorial || 'N/D'} ({libroDetalle.anio_publicacion || 'S/A'})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                    Autor(es)
                  </span>
                  <strong className="text-slate-900">
                    {(libroDetalle.autores || []).map((a) => a.nombre).join('; ')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                    Evaluación Documental
                  </span>
                  <strong className="text-slate-900 inline-flex items-center gap-1 font-mono">
                    <Star className="w-3.5 h-3.5 fill-[#b48a3e] text-[#b48a3e]" />
                    {libroDetalle.calificacion_promedio > 0
                      ? libroDetalle.calificacion_promedio
                      : 'S/C'}{' '}
                    ({libroDetalle.total_resenas} reseñas)
                  </strong>
                </div>
              </div>

              {/* Ejemplares Físicos del Libro */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="font-serif-institucional font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#1b2a4a]" />
                    Inventario de Ejemplares ({libroDetalle.ejemplares?.length || 0})
                  </h4>

                  <form onSubmit={handleCrearEjemplarDesdeDetalle} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      maxLength={20}
                      value={nuevoCodigoEjemplar}
                      onChange={(e) => setNuevoCodigoEjemplar(e.target.value.toUpperCase())}
                      placeholder="Código ej. INV-NEW-001"
                      className="px-3 py-1.5 rounded-sm border border-slate-300 text-xs font-mono"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold cursor-pointer"
                    >
                      + Alta de Ejemplar
                    </button>
                  </form>
                </div>

                {(libroDetalle.ejemplares || []).length === 0 ? (
                  <div className="p-4 rounded-sm border border-slate-300 bg-slate-50 text-xs text-slate-500 text-center">
                    Esta obra aún no tiene ejemplares físicos registrados en inventario.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {libroDetalle.ejemplares.map((ej) => (
                      <div
                        key={ej.id}
                        className="p-3 rounded-sm border border-slate-300 bg-white flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-mono font-bold text-slate-900">
                            {ej.codigo_inventario}
                          </span>
                          <span className="text-slate-500 font-mono ml-2">ID #{ej.id}</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] border ${
                            ej.estado === 'disponible'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : ej.estado === 'prestado'
                              ? 'bg-slate-100 border-slate-300 text-slate-800'
                              : ej.estado === 'mantenimiento'
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : 'bg-red-50 border-red-300 text-red-900'
                          }`}
                        >
                          {ej.estado}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        abierto={Boolean(libroAEliminar)}
        titulo="Baja de registro bibliográfico"
        mensaje={`¿Confirma la eliminación de "${libroAEliminar?.titulo}"? Por integridad referencial, únicamente pueden darse de baja obras sin ejemplares físicos asociados.`}
        textoConfirmar="Confirmar baja"
        cargando={eliminando}
        onConfirmar={handleConfirmarEliminar}
        onCancelar={() => setLibroAEliminar(null)}
      />
    </div>
  );
}
