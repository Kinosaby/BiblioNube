import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Trash2, UserCheck, Tags, Check, X } from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';

export default function AuthorsCategoriesPage() {
  const { notify } = useToast();
  const [autores, setAutores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Nuevos registros
  const [nuevoAutor, setNuevoAutor] = useState('');
  const [nuevaCategoria, setNuevaCategoria] = useState('');

  // Edición en línea
  const [autorEditando, setAutorEditando] = useState(null);
  const [nombreAutorEdit, setNombreAutorEdit] = useState('');
  const [categoriaEditando, setCategoriaEditando] = useState(null);
  const [nombreCategoriaEdit, setNombreCategoriaEdit] = useState('');

  // Eliminación confirmada
  const [itemAEliminar, setItemAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [resAut, resCat] = await Promise.all([
        api.autores.listar(),
        api.categorias.listar()
      ]);
      setAutores(resAut.datos || []);
      setCategorias(resCat.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [notify]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const handleCrearAutor = async (e) => {
    e.preventDefault();
    if (!nuevoAutor.trim()) return;
    try {
      await api.autores.crear(nuevoAutor.trim());
      notify('Autor incorporado al catálogo de autoridad.', 'success');
      setNuevoAutor('');
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCrearCategoria = async (e) => {
    e.preventDefault();
    if (!nuevaCategoria.trim()) return;
    try {
      await api.categorias.crear(nuevaCategoria.trim());
      notify('Clasificación temática registrada.', 'success');
      setNuevaCategoria('');
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const guardarEdicionAutor = async (id) => {
    if (!nombreAutorEdit.trim()) return;
    try {
      await api.autores.actualizar(id, nombreAutorEdit.trim());
      notify('Registro de autor actualizado.', 'success');
      setAutorEditando(null);
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const guardarEdicionCategoria = async (id) => {
    if (!nombreCategoriaEdit.trim()) return;
    try {
      await api.categorias.actualizar(id, nombreCategoriaEdit.trim());
      notify('Clasificación actualizada.', 'success');
      setCategoriaEditando(null);
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleConfirmarEliminar = async () => {
    if (!itemAEliminar) return;
    setEliminando(true);
    try {
      if (itemAEliminar.tipo === 'autor') {
        await api.autores.eliminar(itemAEliminar.item.id);
        notify('Autor eliminado del catálogo.', 'success');
      } else {
        await api.categorias.eliminar(itemAEliminar.item.id);
        notify('Clasificación eliminada del catálogo.', 'success');
      }
      setItemAEliminar(null);
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error', 'Restricción de integridad');
      setItemAEliminar(null);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 border-t-4 border-t-[#1b2a4a] rounded-sm p-5 shadow-2xs">
        <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
          Procesos Técnicos · Control de Autoridades
        </p>
        <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
          Catálogos de Autores y Clasificación Temática
        </h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Entidades normalizadas en PostgreSQL con validación de unicidad e integridad referencial.
        </p>
      </div>

      {cargando ? (
        <div className="py-16 text-center text-sm text-slate-600 bg-white border border-slate-300 rounded-sm">
          Cargando catálogos...
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Columna Autores */}
          <div className="bg-white rounded-sm border border-slate-300 shadow-2xs flex flex-col overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-300 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-institucional font-bold text-sm text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#1b2a4a]" />
                  Catálogo de Autores ({autores.length})
                </h2>
                <span className="text-[11px] font-mono text-slate-500">Tabla: autores</span>
              </div>

              <form onSubmit={handleCrearAutor} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={nuevoAutor}
                  onChange={(e) => setNuevoAutor(e.target.value)}
                  placeholder="Nombre completo del autor..."
                  className="flex-1 px-3 py-1.5 rounded-sm border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#1b2a4a]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Registrar
                </button>
              </form>
            </div>

            <div className="divide-y divide-slate-200 max-h-[500px] overflow-y-auto">
              {autores.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-500">
                  No existen autores registrados. Agregue el primer autor en el formulario superior.
                </div>
              ) : (
                autores.map((a) => (
                <div
                  key={a.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  {autorEditando === a.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        guardarEdicionAutor(a.id);
                      }}
                      className="flex-1 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={nombreAutorEdit}
                        onChange={(e) => setNombreAutorEdit(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setAutorEditando(null);
                          }
                        }}
                        className="flex-1 px-2.5 py-1 rounded-sm border border-[#1b2a4a] text-xs"
                      />
                      <button
                        type="submit"
                        className="p-1.5 rounded-sm bg-emerald-700 text-white cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAutorEditando(null)}
                        className="p-1.5 rounded-sm bg-slate-200 text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{a.nombre}</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          ID #{a.id} · {a.total_libros || 0} obra(s) asociada(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAutorEditando(a.id);
                            setNombreAutorEdit(a.nombre);
                          }}
                          className="p-1.5 rounded-sm text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemAEliminar({ tipo: 'autor', item: a })}
                          className="p-1.5 rounded-sm text-red-800 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
              )}
            </div>
          </div>

          {/* Columna Categorías */}
          <div className="bg-white rounded-sm border border-slate-300 shadow-2xs flex flex-col overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-300 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-institucional font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Tags className="w-4 h-4 text-[#1b2a4a]" />
                  Clasificación Temática ({categorias.length})
                </h2>
                <span className="text-[11px] font-mono text-slate-500">Tabla: categorias</span>
              </div>

              <form onSubmit={handleCrearCategoria} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={nuevaCategoria}
                  onChange={(e) => setNuevaCategoria(e.target.value)}
                  placeholder="Denominación de la categoría..."
                  className="flex-1 px-3 py-1.5 rounded-sm border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#1b2a4a]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Registrar
                </button>
              </form>
            </div>

            <div className="divide-y divide-slate-200 max-h-[500px] overflow-y-auto">
              {categorias.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-500">
                  No existen clasificaciones registradas. Agregue la primera categoría en el formulario superior.
                </div>
              ) : (
                categorias.map((c) => (
                <div
                  key={c.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  {categoriaEditando === c.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        guardarEdicionCategoria(c.id);
                      }}
                      className="flex-1 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={nombreCategoriaEdit}
                        onChange={(e) => setNombreCategoriaEdit(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setCategoriaEditando(null);
                          }
                        }}
                        className="flex-1 px-2.5 py-1 rounded-sm border border-[#1b2a4a] text-xs"
                      />
                      <button
                        type="submit"
                        className="p-1.5 rounded-sm bg-emerald-700 text-white cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCategoriaEditando(null)}
                        className="p-1.5 rounded-sm bg-slate-200 text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{c.nombre}</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          ID #{c.id} · {c.total_libros || 0} obra(s) asociada(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setCategoriaEditando(c.id);
                            setNombreCategoriaEdit(c.nombre);
                          }}
                          className="p-1.5 rounded-sm text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemAEliminar({ tipo: 'categoria', item: c })}
                          className="p-1.5 rounded-sm text-red-800 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        abierto={Boolean(itemAEliminar)}
        titulo={`Baja de ${itemAEliminar?.tipo === 'autor' ? 'autor' : 'clasificación'}`}
        mensaje={`¿Confirma la eliminación de "${itemAEliminar?.item?.nombre}"? Únicamente pueden eliminarse registros sin obras asociadas.`}
        textoConfirmar="Confirmar baja"
        cargando={eliminando}
        onConfirmar={handleConfirmarEliminar}
        onCancelar={() => setItemAEliminar(null)}
      />
    </div>
  );
}
