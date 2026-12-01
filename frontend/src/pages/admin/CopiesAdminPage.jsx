import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Layers, Trash2, X } from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';

export default function CopiesAdminPage() {
  const { notify } = useToast();
  const [ejemplares, setEjemplares] = useState([]);
  const [libros, setLibros] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [libroFiltro, setLibroFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');

  // Modal nuevo ejemplar
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState({
    libro_id: '',
    codigo_inventario: '',
    estado: 'disponible'
  });
  const [guardando, setGuardando] = useState(false);

  // Eliminar ejemplar
  const [ejemplarAEliminar, setEjemplarAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargarLibros = useCallback(async () => {
    try {
      const resLib = await api.libros.listar({ limit: 100 });
      setLibros(resLib.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [notify]);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const resEj = await api.ejemplares.listar({
        q: busqueda,
        libro_id: libroFiltro,
        estado: estadoFiltro
      });
      setEjemplares(resEj.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [busqueda, libroFiltro, estadoFiltro, notify]);

  useEffect(() => {
    cargarLibros();
  }, [cargarLibros]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const abrirModalNuevo = () => {
    const primerLibroId = libros[0]?.id || '';
    setForm({
      libro_id: primerLibroId,
      codigo_inventario: '',
      estado: 'disponible'
    });
    setModalAbierto(true);
  };

  const handleCrearEjemplar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.ejemplares.crear(form);
      notify('Ejemplar físico inventariado.', 'success');
      setModalAbierto(false);
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const handleCambioEstado = async (ejemplar, nuevoEstado) => {
    try {
      await api.ejemplares.actualizar(ejemplar.id, { estado: nuevoEstado });
      notify(
        `Situación del ejemplar ${ejemplar.codigo_inventario} actualizada a "${nuevoEstado}".`,
        'success'
      );
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleEliminar = async () => {
    if (!ejemplarAEliminar) return;
    setEliminando(true);
    try {
      await api.ejemplares.eliminar(ejemplarAEliminar.id);
      notify('Ejemplar eliminado del inventario.', 'success');
      setEjemplarAEliminar(null);
      cargarDatos();
    } catch (err) {
      notify(err.message, 'error');
      setEjemplarAEliminar(null);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 border-t-4 border-t-[#1b2a4a] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
            Control Patrimonial · Existencias
          </p>
          <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Inventario de Ejemplares Físicos
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Control individual por número de inventario y situación operativa (disponible, prestado,
            mantenimiento, baja).
          </p>
        </div>
        <button
          type="button"
          onClick={abrirModalNuevo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Alta de Ejemplar
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-sm border border-slate-300 p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Filtrar por código de inventario o título..."
            className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-slate-300 text-xs focus:outline-none focus:border-[#1b2a4a]"
          />
        </div>

        <select
          value={libroFiltro}
          onChange={(e) => setLibroFiltro(e.target.value)}
          className="px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#1b2a4a]"
        >
          <option value="">Todas las obras del catálogo</option>
          {libros.map((l) => (
            <option key={l.id} value={l.id}>
              #{l.id} · {l.titulo}
            </option>
          ))}
        </select>

        <select
          value={estadoFiltro}
          onChange={(e) => setEstadoFiltro(e.target.value)}
          className="px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#1b2a4a]"
        >
          <option value="">Todas las situaciones</option>
          <option value="disponible">Disponible</option>
          <option value="prestado">Prestado</option>
          <option value="mantenimiento">En mantenimiento</option>
          <option value="baja">Dado de baja</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
        {cargando ? (
          <div className="py-16 text-center text-sm text-slate-600">Cargando inventario...</div>
        ) : ejemplares.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Layers className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800">No se localizaron ejemplares</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider border-b border-slate-300">
                  <th className="py-3 px-4 font-semibold">ID</th>
                  <th className="py-3 px-4 font-semibold">Código de Inventario</th>
                  <th className="py-3 px-4 font-semibold">Obra Asociada</th>
                  <th className="py-3 px-4 font-semibold">Situación Actual</th>
                  <th className="py-3 px-4 font-semibold">Modificar Situación</th>
                  <th className="py-3 px-4 font-semibold text-right">Baja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ejemplares.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">#{e.id}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 font-mono font-bold text-slate-900">
                        {e.codigo_inventario}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-serif-institucional font-bold text-slate-900">
                        {e.libro_titulo}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        Registro Obra #{e.libro_id}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] border ${
                          e.estado === 'disponible'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : e.estado === 'prestado'
                            ? 'bg-slate-100 border-slate-300 text-slate-800'
                            : e.estado === 'mantenimiento'
                            ? 'bg-amber-50 border-amber-300 text-amber-900'
                            : 'bg-red-50 border-red-300 text-red-900'
                        }`}
                      >
                        {e.estado}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {e.estado === 'prestado' ? (
                        <span className="text-[11px] text-slate-500 italic">
                          En préstamo activo (gestionar en Circulación)
                        </span>
                      ) : (
                        <select
                          value={e.estado}
                          onChange={(ev) => handleCambioEstado(e, ev.target.value)}
                          className="px-2.5 py-1 rounded-sm border border-slate-300 bg-white text-xs font-medium focus:outline-none focus:border-[#1b2a4a]"
                        >
                          <option value="disponible">disponible</option>
                          <option value="mantenimiento">mantenimiento</option>
                          <option value="baja">baja</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setEjemplarAEliminar(e)}
                        className="p-1.5 rounded-sm text-red-800 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nuevo Ejemplar */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-sm border border-slate-300 shadow-lg max-w-md w-full overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
              <h3 className="font-serif-institucional font-bold text-slate-900 text-sm">
                Alta de Ejemplar en Inventario
              </h3>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCrearEjemplar} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Obra Asociada *
                </label>
                <select
                  required
                  value={form.libro_id}
                  onChange={(e) =>
                    setForm({ ...form, libro_id: e.target.value ? Number(e.target.value) : '' })
                  }
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm bg-white"
                >
                  <option value="">Seleccione una obra...</option>
                  {libros.map((l) => (
                    <option key={l.id} value={l.id}>
                      #{l.id} · {l.titulo}
                    </option>
                  ))}
                </select>
                {libros.length === 0 && (
                  <p className="text-[11px] text-amber-800 mt-1">
                    No existen libros catalogados. Registre primero una obra en el Catálogo Bibliográfico.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Código de Inventario Único *
                </label>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={form.codigo_inventario}
                  onChange={(e) =>
                    setForm({ ...form, codigo_inventario: e.target.value.toUpperCase() })
                  }
                  placeholder="Ej. INV-CC-004"
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Situación Inicial *
                </label>
                <select
                  value={form.estado}
                  onChange={(e) => setForm({ ...form, estado: e.target.value })}
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm bg-white"
                >
                  <option value="disponible">disponible</option>
                  <option value="mantenimiento">mantenimiento</option>
                  <option value="baja">baja</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-1.5 rounded-sm border border-slate-300 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="px-5 py-1.5 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  {guardando ? 'Registrando...' : 'Guardar Ejemplar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        abierto={Boolean(ejemplarAEliminar)}
        titulo="Eliminar ejemplar del inventario"
        mensaje={`¿Confirma la eliminación del ejemplar ${ejemplarAEliminar?.codigo_inventario}? Si cuenta con historial de circulación, se recomienda cambiar su situación a "baja".`}
        textoConfirmar="Eliminar ejemplar"
        cargando={eliminando}
        onConfirmar={handleEliminar}
        onCancelar={() => setEjemplarAEliminar(null)}
      />
    </div>
  );
}
