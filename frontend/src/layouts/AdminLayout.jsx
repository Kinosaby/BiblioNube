import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Tags,
  Layers,
  ArrowLeftRight,
  AlertOctagon,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
  Database,
  GraduationCap,
  Landmark,
  UserCog
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AccountModal from '../components/AccountModal.jsx';

export default function AdminLayout() {
  const { usuario, estadoSistema, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [modalCuentaAbierto, setModalCuentaAbierto] = useState(false);

  const enlaces = [
    { to: '/admin/dashboard', label: 'Tablero General', icon: LayoutDashboard },
    { to: '/admin/libros', label: 'Catálogo Bibliográfico', icon: BookOpen },
    { to: '/admin/catalogos', label: 'Autores y Clasificación', icon: Tags },
    { to: '/admin/ejemplares', label: 'Inventario de Ejemplares', icon: Layers },
    { to: '/admin/prestamos', label: 'Circulación y Préstamos', icon: ArrowLeftRight },
    { to: '/admin/vencidos', label: 'Control de Vencimientos', icon: AlertOctagon },
    { to: '/admin/usuarios', label: 'Padrón de Usuarios', icon: Users },
    { to: '/admin/estadisticas', label: 'Informes y Estadísticas', icon: BarChart3 }
  ];

  const pgInfo = estadoSistema?.bases_de_datos?.relacional_postgresql_supabase;
  const mongoInfo = estadoSistema?.bases_de_datos?.no_relacional_mongodb_atlas;
  const pgConectado = pgInfo?.conectado;
  const mongoConectado = mongoInfo?.conectado;

  return (
    <div className="min-h-screen bg-[#f4f5f7] flex">
      {/* Overlay móvil */}
      {menuAbierto && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setMenuAbierto(false)}
        />
      )}

      {/* Menú Lateral Institucional */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-68 bg-[#162238] text-slate-200 border-r border-slate-800 border-t-4 border-t-[#b48a3e] flex flex-col transition-transform duration-200 ${
          menuAbierto ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Cabecera Institucional */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-[#1b2a4a] border border-[#b48a3e]/60 flex items-center justify-center text-[#e2c785]">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif-institucional font-bold text-base tracking-tight text-white block leading-none">
                BiblioNube
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest block mt-1">
                Administración Bibliotecaria
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMenuAbierto(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Gestión Operativa
          </p>
          {enlaces.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuAbierto(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#223354] text-white border-l-3 border-[#d4af37] font-semibold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-800 space-y-0.5">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Consulta Pública
            </p>
            <NavLink
              to="/catalogo"
              onClick={() => setMenuAbierto(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-sm text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Catálogo Público (OPAC)</span>
            </NavLink>
          </div>
        </nav>

        {/* Estado de Bases Híbridas en Sidebar */}
        <div className="p-3.5 m-3 rounded-sm bg-[#111c33] border border-slate-800 text-[11px] space-y-1.5">
          <div className="flex items-center justify-between text-slate-200 font-semibold border-b border-slate-800 pb-1.5">
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#d4af37]" />
              Estado de Servidores
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>PostgreSQL (Relacional):</span>
            <span
              className={`font-mono ${
                pgInfo?.estado === 'error_conexion'
                  ? 'text-red-400'
                  : pgConectado
                  ? 'text-emerald-300'
                  : 'text-slate-200'
              }`}
            >
              {pgInfo?.estado === 'error_conexion' ? 'Error' : pgConectado ? 'En línea' : 'Local'}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>MongoDB (Documental):</span>
            <span
              className={`font-mono ${
                mongoInfo?.estado === 'error_conexion'
                  ? 'text-red-400'
                  : mongoConectado
                  ? 'text-emerald-300'
                  : 'text-slate-200'
              }`}
            >
              {mongoInfo?.estado === 'error_conexion'
                ? 'Error'
                : mongoConectado
                ? 'En línea'
                : 'Local'}
            </span>
          </div>
        </div>

        {/* Usuario actual */}
        <div className="p-4 border-t border-slate-800 bg-[#111c33] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {usuario?.nombre} {usuario?.apellidos}
            </p>
            <p className="text-[11px] text-slate-400 font-mono truncate">
              {usuario?.matricula} · Bibliotecario
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setModalCuentaAbierto(true)}
              title="Mi cuenta y cambio de contraseña"
              className="p-1.5 rounded-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <UserCog className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                cerrarSesion();
                navigate('/');
              }}
              title="Cerrar sesión"
              className="p-1.5 rounded-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Contenido Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Encabezado Superior Formal */}
        <header className="h-14 bg-white border-b border-slate-300 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              className="lg:hidden p-1.5 rounded-sm text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-serif-institucional font-bold text-slate-900 text-sm">
                Dirección General de Bibliotecas
              </span>
              <span className="hidden sm:inline text-slate-400">|</span>
              <span className="hidden sm:inline text-slate-600">
                Sistema Automatizado de Control Bibliográfico
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setModalCuentaAbierto(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-medium transition-colors cursor-pointer"
            >
              <UserCog className="w-3.5 h-3.5 text-[#1b2a4a]" />
              {usuario?.matricula}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        <footer className="bg-white border-t border-slate-300 py-3 px-4 sm:px-8 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-1">
          <span>
            <strong className="font-serif-institucional text-slate-900">BiblioNube</strong> · Panel Administrativo
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#1b2a4a]">
            Created By Kinosaby
          </span>
        </footer>
      </div>

      <AccountModal
        abierto={modalCuentaAbierto}
        onCerrar={() => setModalCuentaAbierto(false)}
      />
    </div>
  );
}
