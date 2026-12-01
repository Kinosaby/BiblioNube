import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit3,
  History,
  UserCheck,
  UserX,
  X
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function UsersAdminPage() {
  const { usuario: usuarioActual, actualizarPerfil } = useAuth();
  const { notify } = useToast();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [busqueda, setBusqueda] = useState('');
  const [rolFiltro, setRolFiltro] = useState('');
  const [activoFiltro, setActivoFiltro] = useState('');

  // Modal Crear / Editar Usuario
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({
    matricula: '',
    nombre: '',
    apellidos: '',
    correo: '',
    rol: 'alumno',
    activo: true,
    password: ''
  });

  // Modal Historial de préstamos de un usuario
  const [usuarioHistorial, setUsuarioHistorial] = useState(null);
  const [prestamosUsuario, setPrestamosUsuario] = useState([]);

  const cargarUsuarios = useCallback(async () => {
    setCargando(true);
    try {
      const res = await api.usuarios.listar({
        q: busqueda,
        rol: rolFiltro,
        activo: activoFiltro
      });
      setUsuarios(res.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [busqueda, rolFiltro, activoFiltro, notify]);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const abrirModalNuevo = () => {
    setUsuarioEditando(null);
    setForm({
      matricula: '',
      nombre: '',
      apellidos: '',
      correo: '',
      rol: 'alumno',
      activo: true,
      password: ''
    });
    setModalAbierto(true);
  };

  const abrirModalEditar = (u) => {
    setUsuarioEditando(u);
    setForm({
      matricula: u.matricula,
      nombre: u.nombre,
      apellidos: u.apellidos,
      correo: u.correo,
      rol: u.rol,
      activo: u.activo,
      password: ''
    });
    setModalAbierto(true);
  };

  const handleGuardarUsuario = async (e) => {
    e.preventDefault();
    if (!usuarioEditando || form.password !== '') {
      if (form.password.trim().length < 6) {
        notify('La contraseña debe contener al menos 6 caracteres válidos.', 'warning');
        return;
      }
    }
    setGuardando(true);
    try {
      if (usuarioEditando) {
        await api.usuarios.actualizar(usuarioEditando.id, form);
        if (Number(usuarioEditando.id) === Number(usuarioActual?.id)) {
          await actualizarPerfil({
            matricula: form.matricula,
            nombre: form.nombre,
            apellidos: form.apellidos,
            correo: form.correo
          }).catch(() => {});
        }
        notify('Expediente de usuario actualizado.', 'success');
      } else {
        await api.usuarios.crear(form);
        notify('Usuario incorporado al padrón.', 'success');
      }
      setModalAbierto(false);
      cargarUsuarios();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const toggleActivoRapido = async (u) => {
    if (Number(u.id) === Number(usuarioActual?.id)) {
      notify('No puede desactivar su propia cuenta en sesión.', 'warning');
      return;
    }
    try {
      await api.usuarios.actualizar(u.id, { activo: !u.activo });
      notify(
        `Cuenta de ${u.nombre} ${!u.activo ? 'habilitada' : 'suspendida'}.`,
        'info'
      );
      cargarUsuarios();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const verHistorialPrestamos = async (u) => {
    try {
      const res = await api.usuarios.listarPrestamos(u.id);
      setUsuarioHistorial(u);
      setPrestamosUsuario(res.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 border-t-4 border-t-[#1b2a4a] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
            Administración Escolar · Directorio
          </p>
          <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Padrón Institucional de Usuarios
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Control de cuentas de alumnos y personal bibliotecario, vigencia de derechos y estado de
            préstamos.
          </p>
        </div>
        <button
          type="button"
          onClick={abrirModalNuevo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Alta de Usuario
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
            placeholder="Filtrar por nombre, matrícula o correo..."
            className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-slate-300 text-xs focus:outline-none focus:border-[#1b2a4a]"
          />
        </div>
        <select
          value={rolFiltro}
          onChange={(e) => setRolFiltro(e.target.value)}
          className="px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#1b2a4a]"
        >
          <option value="">Todos los perfiles</option>
          <option value="alumno">Alumno</option>
          <option value="bibliotecario">Bibliotecario</option>
        </select>
        <select
          value={activoFiltro}
          onChange={(e) => setActivoFiltro(e.target.value)}
          className="px-3 py-1.5 rounded-sm border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#1b2a4a]"
        >
          <option value="">Todas las situaciones</option>
          <option value="true">Únicamente Cuentas Activas</option>
          <option value="false">Únicamente Cuentas Inactivas</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
        {cargando ? (
          <div className="py-16 text-center text-sm text-slate-600">Cargando padrón...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider border-b border-slate-300">
                  <th className="py-3 px-4 font-semibold">Matrícula</th>
                  <th className="py-3 px-4 font-semibold">Nombre Completo</th>
                  <th className="py-3 px-4 font-semibold">Correo Institucional</th>
                  <th className="py-3 px-4 font-semibold">Perfil</th>
                  <th className="py-3 px-4 font-semibold text-center">Préstamos Vigentes</th>
                  <th className="py-3 px-4 font-semibold">Vigencia</th>
                  <th className="py-3 px-4 font-semibold text-right">Operaciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-4 text-center text-xs text-slate-500">
                      No se encontraron usuarios que coincidan con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  usuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {u.matricula}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {u.nombre} {u.apellidos}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">{u.correo}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] border ${
                          u.rol === 'bibliotecario'
                            ? 'bg-slate-800 border-slate-800 text-white'
                            : 'bg-slate-100 border-slate-300 text-slate-800'
                        }`}
                      >
                        {u.rol}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-800">
                      {u.prestamos_activos || 0}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={Number(u.id) === Number(usuarioActual?.id)}
                        onClick={() => toggleActivoRapido(u)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          u.activo
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-red-50 border-red-300 text-red-900'
                        }`}
                      >
                        {u.activo ? (
                          <>
                            <UserCheck className="w-3 h-3" /> Activo
                          </>
                        ) : (
                          <>
                            <UserX className="w-3 h-3" /> Inactivo
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => verHistorialPrestamos(u)}
                          title="Consultar historial de circulación"
                          className="p-1.5 rounded-sm text-[#1b2a4a] hover:bg-slate-100 cursor-pointer"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirModalEditar(u)}
                          title="Editar expediente"
                          className="p-1.5 rounded-sm text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Crear / Editar Usuario */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-sm border border-slate-300 shadow-lg max-w-md w-full overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
              <h3 className="font-serif-institucional font-bold text-slate-900 text-sm">
                {usuarioEditando ? 'Edición de Usuario' : 'Alta de Usuario en Padrón'}
              </h3>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGuardarUsuario} className="p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Matrícula * {form.rol === 'alumno' ? '(solo números)' : ''}
                  </label>
                  <input
                    type="text"
                    inputMode={form.rol === 'alumno' ? 'numeric' : 'text'}
                    pattern={form.rol === 'alumno' ? '[0-9]+' : undefined}
                    title={
                      form.rol === 'alumno'
                        ? 'La matrícula de alumno debe contener únicamente números'
                        : undefined
                    }
                    required
                    maxLength={20}
                    value={form.matricula}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        matricula:
                          form.rol === 'alumno'
                            ? e.target.value.replace(/\D/g, '')
                            : e.target.value.toUpperCase()
                      })
                    }
                    placeholder={form.rol === 'alumno' ? 'Solo números (ej. 2430036)' : 'Ej. BIB-001'}
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Perfil *
                  </label>
                  <select
                    value={form.rol}
                    disabled={Number(usuarioEditando?.id) === Number(usuarioActual?.id)}
                    onChange={(e) => {
                      const nuevoRol = e.target.value;
                      setForm({
                        ...form,
                        rol: nuevoRol,
                        matricula:
                          nuevoRol === 'alumno'
                            ? form.matricula.replace(/\D/g, '')
                            : form.matricula
                      });
                    }}
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm bg-white disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="alumno">alumno</option>
                    <option value="bibliotecario">bibliotecario</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Nombre(s) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Apellidos *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={form.apellidos}
                    onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Correo Institucional *
                </label>
                <input
                  type="email"
                  required
                  maxLength={100}
                  value={form.correo}
                  onChange={(e) => setForm({ ...form, correo: e.target.value })}
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  {usuarioEditando
                    ? 'Nueva Contraseña (dejar vacío para conservar actual)'
                    : 'Contraseña de Acceso * (mín. 6 caracteres)'}
                </label>
                <input
                  type="password"
                  required={!usuarioEditando}
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="chk-activo"
                  type="checkbox"
                  disabled={Number(usuarioEditando?.id) === Number(usuarioActual?.id)}
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  className="w-3.5 h-3.5 rounded-xs text-[#1b2a4a] disabled:opacity-50"
                />
                <label htmlFor="chk-activo" className="text-xs font-semibold text-slate-700">
                  Usuario con derechos vigentes de préstamo
                </label>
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
                  {guardando ? 'Guardando...' : 'Guardar Registro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Historial de Préstamos del Usuario */}
      {usuarioHistorial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-sm border border-slate-300 shadow-lg max-w-2xl w-full overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
              <div>
                <h3 className="font-serif-institucional font-bold text-slate-900 text-sm">
                  Historial de Circulación: {usuarioHistorial.nombre} {usuarioHistorial.apellidos}
                </h3>
                <p className="text-xs font-mono text-slate-500">{usuarioHistorial.matricula}</p>
              </div>
              <button
                type="button"
                onClick={() => setUsuarioHistorial(null)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 max-h-96 overflow-y-auto space-y-2">
              {prestamosUsuario.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Este usuario no registra operaciones de préstamo.
                </p>
              ) : (
                prestamosUsuario.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-sm border border-slate-300 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-serif-institucional font-bold text-slate-900">
                        {p.libro?.titulo}
                      </p>
                      <p className="text-slate-600 font-mono text-[11px] mt-0.5">
                        Inventario: {p.ejemplar?.codigo_inventario} · Salida: {p.fecha_prestamo} →
                        Vencimiento: {p.fecha_limite}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] border ${
                        p.vencido
                          ? 'bg-red-50 border-red-300 text-red-900'
                          : p.estado === 'activo'
                          ? 'bg-slate-100 border-slate-300 text-slate-800'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      }`}
                    >
                      {p.vencido ? `Vencido (${p.dias_retraso}d)` : p.estado}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
