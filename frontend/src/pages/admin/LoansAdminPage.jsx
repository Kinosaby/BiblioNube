import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  ArrowLeftRight,
  X,
  Calendar,
  BookOpen,
  User
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';

function formatearFechaLocal(d = new Date()) {
  const anio = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function obtenerHoy() {
  return formatearFechaLocal(new Date());
}

function obtenerMasDias(dias = 14) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return formatearFechaLocal(d);
}

export default function LoansAdminPage() {
  const { notify } = useToast();
  const [prestamos, setPrestamos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [libros, setLibros] = useState([]);
  const [ejemplaresLibro, setEjemplaresLibro] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Filtros de tabla
  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');

  // Modal de Nuevo Préstamo
  const [modalAbierto, setModalAbierto] = useState(false);
  const [busquedaLibroModal, setBusquedaLibroModal] = useState('');
  const [libroSeleccionadoId, setLibroSeleccionadoId] = useState('');
  const [formPrestamo, setFormPrestamo] = useState({
    usuario_id: '',
    ejemplar_id: '',
    fecha_prestamo: obtenerHoy(),
    fecha_limite: obtenerMasDias(14)
  });
  const [guardando, setGuardando] = useState(false);

  // Modal confirmar devolución
  const [prestamoADevolver, setPrestamoADevolver] = useState(null);
  const [devolviendo, setDevolviendo] = useState(false);

  const cargarCatalogosModal = useCallback(async () => {
    try {
      const [resUsuarios, resLibros] = await Promise.all([
        api.usuarios.listar(),
        api.libros.listar({ limit: 100 })
      ]);
      setUsuarios(resUsuarios.datos || []);
      setLibros(resLibros.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [notify]);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const resPrestamos = await api.prestamos.listar({ q: busqueda, estado: estadoFiltro });
      setPrestamos(resPrestamos.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [busqueda, estadoFiltro, notify]);

  useEffect(() => {
    cargarCatalogosModal();
  }, [cargarCatalogosModal]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const seleccionarLibroParaPrestamo = async (libroId) => {
    setLibroSeleccionadoId(libroId);
    if (!libroId) {
      setEjemplaresLibro([]);
      setFormPrestamo((prev) => ({ ...prev, ejemplar_id: '' }));
      return;
    }
    try {
      const res = await api.libros.listarEjemplares(libroId);
      const todos = res.datos || [];
      setEjemplaresLibro(todos);
      const primerDisponible = todos.find((e) => e.estado === 'disponible');
      setFormPrestamo((prev) => ({
        ...prev,
        ejemplar_id: primerDisponible ? primerDisponible.id : ''
      }));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const abrirModalNuevoPrestamo = async () => {
    const alumnosActivos = usuarios.filter((u) => u.rol === 'alumno' && u.activo);
    const primerAlumno = alumnosActivos[0]?.id || '';
    const primerLibroConDisp = libros.find((l) => l.ejemplares_disponibles > 0) || libros[0];

    setFormPrestamo({
      usuario_id: primerAlumno,
      ejemplar_id: '',
      fecha_prestamo: obtenerHoy(),
      fecha_limite: obtenerMasDias(14)
    });
    setBusquedaLibroModal('');
    setModalAbierto(true);

    if (primerLibroConDisp) {
      await seleccionarLibroParaPrestamo(primerLibroConDisp.id);
    } else {
      setLibroSeleccionadoId('');
      setEjemplaresLibro([]);
    }
  };

  const handleConfirmarPrestamo = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.prestamos.crear(formPrestamo);
      notify(
        'Operación de préstamo registrada. Ejemplar marcado como "prestado".',
        'success'
      );
      setModalAbierto(false);
      cargarDatos();
      cargarCatalogosModal();
    } catch (err) {
      notify(err.message, 'error', 'No se pudo registrar el préstamo');
    } finally {
      setGuardando(false);
    }
  };

  const handleConfirmarDevolucion = async () => {
    if (!prestamoADevolver) return;
    setDevolviendo(true);
    try {
      await api.prestamos.registrarDevolucion(prestamoADevolver.id);
      notify(
        `Devolución registrada. Ejemplar ${prestamoADevolver.ejemplar?.codigo_inventario} reincorporado a sala.`,
        'success'
      );
      setPrestamoADevolver(null);
      cargarDatos();
      cargarCatalogosModal();
    } catch (err) {
      notify(err.message, 'error');
      setPrestamoADevolver(null);
    } finally {
      setDevolviendo(false);
    }
  };

  const librosFiltradosModal = libros.filter(
    (l) =>
      !busquedaLibroModal.trim() ||
      l.titulo.toLowerCase().includes(busquedaLibroModal.toLowerCase()) ||
      (l.isbn && l.isbn.includes(busquedaLibroModal))
  );

  return (
    <div className="space-y-6">
      {/* Encabezado Formal */}
      <div className="bg-white border border-slate-300 border-t-4 border-t-[#1b2a4a] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
            Servicios al Público · Control de Circulación
          </p>
          <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Registro de Préstamos y Devoluciones
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Control transaccional con restricción de unicidad parcial sobre ejemplares en préstamo
            (PostgreSQL).
          </p>
        </div>
        <button
          type="button"
          onClick={abrirModalNuevoPrestamo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Registrar Préstamo
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-sm border border-slate-300 p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Filtrar por solicitante, matrícula, título de la obra o código de inventario..."
            className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-slate-300 text-xs focus:outline-none focus:border-[#1b2a4a]"
          />
        </div>
        <select
          value={estadoFiltro}
          onChange={(e) => setEstadoFiltro(e.target.value)}
          className="px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#1b2a4a]"
        >
          <option value="">Todas las operaciones (Vigentes y Devueltos)</option>
          <option value="activo">Únicamente Préstamos Vigentes</option>
          <option value="devuelto">Únicamente Préstamos Devueltos</option>
        </select>
      </div>

      {/* Tabla de Préstamos */}
      <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
        {cargando ? (
          <div className="py-16 text-center text-sm text-slate-600">Cargando operaciones...</div>
        ) : prestamos.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <ArrowLeftRight className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800">Sin registros de circulación</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider border-b border-slate-300">
                  <th className="py-3 px-4 font-semibold">Folio</th>
                  <th className="py-3 px-4 font-semibold">Solicitante</th>
                  <th className="py-3 px-4 font-semibold">Obra y Ejemplar</th>
                  <th className="py-3 px-4 font-semibold">Salida</th>
                  <th className="py-3 px-4 font-semibold">Vencimiento</th>
                  <th className="py-3 px-4 font-semibold">Entrega Real</th>
                  <th className="py-3 px-4 font-semibold">Situación</th>
                  <th className="py-3 px-4 font-semibold text-right">Operación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {prestamos.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">#{p.id}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">
                        {p.usuario?.nombre} {p.usuario?.apellidos}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {p.usuario?.matricula}
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-serif-institucional font-bold text-slate-900 line-clamp-1">
                        {p.libro?.titulo}
                      </p>
                      <span className="font-mono text-[11px] text-slate-600">
                        Inventario: {p.ejemplar?.codigo_inventario}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">{p.fecha_prestamo}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{p.fecha_limite}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {p.fecha_devolucion || '—'}
                    </td>
                    <td className="py-3 px-4">
                      {p.vencido ? (
                        <span className="inline-block px-2 py-0.5 rounded-sm font-bold uppercase text-[10px] bg-red-50 border border-red-300 text-red-900">
                          Vencido ({p.dias_retraso}d)
                        </span>
                      ) : p.estado === 'activo' ? (
                        <span className="inline-block px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] bg-slate-100 border border-slate-300 text-slate-800">
                          Vigente
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] bg-emerald-50 border border-emerald-300 text-emerald-900">
                          Devuelto
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {p.estado === 'activo' ? (
                        <button
                          type="button"
                          onClick={() => setPrestamoADevolver(p)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#2e5a44] hover:bg-[#204231] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Registrar Devolución
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-400">Concluido</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nuevo Préstamo */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-sm border border-slate-300 shadow-lg max-w-xl w-full overflow-hidden my-8">
            <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
              <h3 className="font-serif-institucional font-bold text-slate-900 text-sm">
                Boleta de Registro de Préstamo
              </h3>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmarPrestamo} className="p-5 space-y-4">
              {/* Paso 1: Seleccionar alumno */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#1b2a4a]" />
                  1. Usuario Solicitante *
                </label>
                <select
                  required
                  value={formPrestamo.usuario_id}
                  onChange={(e) =>
                    setFormPrestamo({
                      ...formPrestamo,
                      usuario_id: e.target.value ? Number(e.target.value) : ''
                    })
                  }
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm bg-white"
                >
                  <option value="">Seleccione un usuario...</option>
                  {usuarios.map((u) => (
                    <option key={u.id} value={u.id} disabled={!u.activo}>
                      {u.matricula} · {u.nombre} {u.apellidos} ({u.rol})
                      {!u.activo ? ' [CUENTA INACTIVA]' : ''}
                    </option>
                  ))}
                </select>
                {usuarios.filter((u) => u.activo).length === 0 && (
                  <p className="text-[11px] text-amber-800 mt-1">
                    No existen usuarios activos disponibles para préstamo en el padrón.
                  </p>
                )}
              </div>

              {/* Paso 2: Buscar y seleccionar libro */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#1b2a4a]" />
                  2. Obra Bibliográfica *
                </label>
                <input
                  type="text"
                  value={busquedaLibroModal}
                  onChange={(e) => setBusquedaLibroModal(e.target.value)}
                  placeholder="Filtrar catálogo por título o ISBN..."
                  className="w-full px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-slate-50"
                />
                <select
                  required
                  value={libroSeleccionadoId}
                  onChange={(e) =>
                    seleccionarLibroParaPrestamo(e.target.value ? Number(e.target.value) : '')
                  }
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm bg-white"
                >
                  <option value="">Seleccione una obra...</option>
                  {librosFiltradosModal.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.titulo} ({l.ejemplares_disponibles} disp. de {l.total_ejemplares})
                    </option>
                  ))}
                </select>
                {libros.length === 0 && (
                  <p className="text-[11px] text-amber-800">
                    No hay obras catalogadas todavía. Registre primero un libro y sus ejemplares.
                  </p>
                )}
              </div>

              {/* Paso 3: Seleccionar ejemplar físico disponible */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  3. Ejemplar Físico *
                </label>
                <select
                  required
                  value={formPrestamo.ejemplar_id}
                  onChange={(e) =>
                    setFormPrestamo({
                      ...formPrestamo,
                      ejemplar_id: e.target.value ? Number(e.target.value) : ''
                    })
                  }
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm bg-white font-mono"
                >
                  <option value="">Seleccione un ejemplar...</option>
                  {ejemplaresLibro.map((ej) => (
                    <option key={ej.id} value={ej.id} disabled={ej.estado !== 'disponible'}>
                      {ej.codigo_inventario} — Situación: {ej.estado.toUpperCase()}
                    </option>
                  ))}
                </select>
                {libroSeleccionadoId &&
                  ejemplaresLibro.filter((ej) => ej.estado === 'disponible').length === 0 && (
                    <p className="text-[11px] text-amber-800 mt-1">
                      La obra seleccionada no cuenta con ejemplares en estado disponible.
                    </p>
                  )}
              </div>

              {/* Paso 4 y 5: Fechas de préstamo y límite */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#1b2a4a]" />
                    4. Fecha de Salida *
                  </label>
                  <input
                    type="date"
                    required
                    value={formPrestamo.fecha_prestamo}
                    onChange={(e) =>
                      setFormPrestamo({ ...formPrestamo, fecha_prestamo: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#1b2a4a]" />
                    5. Fecha de Vencimiento *
                  </label>
                  <input
                    type="date"
                    required
                    value={formPrestamo.fecha_limite}
                    onChange={(e) =>
                      setFormPrestamo({ ...formPrestamo, fecha_limite: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              {/* Paso 6: Confirmar */}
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
                  {guardando ? 'Registrando...' : '6. Autorizar Préstamo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        abierto={Boolean(prestamoADevolver)}
        titulo="Recepción de ejemplar en devolución"
        mensaje={`¿Confirma la recepción física del ejemplar ${prestamoADevolver?.ejemplar?.codigo_inventario} ("${prestamoADevolver?.libro?.titulo}") asignado a ${prestamoADevolver?.usuario?.nombre} ${prestamoADevolver?.usuario?.apellidos}?`}
        textoConfirmar="Confirmar recepción"
        variante="primary"
        cargando={devolviendo}
        onConfirmar={handleConfirmarDevolucion}
        onCancelar={() => setPrestamoADevolver(null)}
      />
    </div>
  );
}
