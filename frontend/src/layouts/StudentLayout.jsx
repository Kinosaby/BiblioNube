import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  Landmark,
  BookOpen,
  Clock,
  LogOut,
  ShieldCheck,
  UserCog
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AccountModal from '../components/AccountModal.jsx';

export default function StudentLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [modalCuentaAbierto, setModalCuentaAbierto] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f5f7] flex flex-col">
      {/* Cintillo institucional superior */}
      <div className="bg-[#111c33] text-slate-300 border-b border-slate-800 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between">
          <span>Dirección General de Bibliotecas · Catálogo Público de Acceso en Línea (OPAC)</span>
          <span className="font-mono text-[10px] text-slate-400 hidden sm:inline">
            SERVICIOS DE INFORMACIÓN BIBLIOGRÁFICA
          </span>
        </div>
      </div>

      {/* Cabecera principal */}
      <header className="bg-[#1b2a4a] text-white border-b-3 border-[#b48a3e] sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link to="/catalogo" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-[#111c33] border border-[#b48a3e]/70 flex items-center justify-center text-[#e2c785]">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif-institucional font-bold text-lg tracking-tight block leading-none text-white">
                  BiblioNube
                </span>
                <span className="text-[10px] text-slate-300 uppercase tracking-widest block mt-1">
                  Acervo Bibliográfico Institucional
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <NavLink
                to="/catalogo"
                end
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-white/15 text-white border-b-2 border-[#e2c785]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <BookOpen className="w-3.5 h-3.5" />
                Catálogo General
              </NavLink>

              {usuario && (
                <NavLink
                  to="/mis-prestamos"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'bg-white/15 text-white border-b-2 border-[#e2c785]'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Clock className="w-3.5 h-3.5" />
                  Mis Préstamos
                </NavLink>
              )}

              {usuario?.rol === 'bibliotecario' && (
                <NavLink
                  to="/admin/dashboard"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider text-[#e2c785] hover:bg-white/5 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Panel Administrativo
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {usuario ? (
              <div className="flex items-center gap-2 pl-3 border-l border-slate-700">
                <div className="text-right hidden sm:block mr-1">
                  <p className="text-xs font-semibold text-white leading-tight">
                    {usuario.nombre} {usuario.apellidos}
                  </p>
                  <p className="text-[11px] text-slate-300 font-mono">
                    {usuario.matricula} · {usuario.rol === 'bibliotecario' ? 'Bibliotecario' : 'Alumno'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalCuentaAbierto(true)}
                  title="Mi cuenta y cambio de contraseña"
                  className="p-1.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
                  className="p-1.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login?modo=registro"
                  className="hidden sm:inline-block px-3.5 py-1.5 rounded-sm border border-slate-500 hover:bg-white/10 text-slate-200 text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Registrarse
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-1.5 rounded-sm bg-[#b48a3e] hover:bg-[#9a7430] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Iniciar Sesión
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sub-navegación móvil */}
        <div className="md:hidden px-4 py-2 bg-[#111c33] border-t border-slate-800 flex items-center gap-2">
          <NavLink
            to="/catalogo"
            end
            className={({ isActive }) =>
              `flex-1 text-center py-1.5 rounded-sm text-xs font-semibold ${
                isActive ? 'bg-[#1b2a4a] text-white border border-slate-600' : 'text-slate-300'
              }`
            }
          >
            Catálogo
          </NavLink>
          {usuario && (
            <NavLink
              to="/mis-prestamos"
              className={({ isActive }) =>
                `flex-1 text-center py-1.5 rounded-sm text-xs font-semibold ${
                  isActive ? 'bg-[#1b2a4a] text-white border border-slate-600' : 'text-slate-300'
                }`
              }
            >
              Mis Préstamos
            </NavLink>
          )}
          {usuario?.rol === 'bibliotecario' && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `flex-1 text-center py-1.5 rounded-sm text-xs font-semibold ${
                  isActive
                    ? 'bg-[#1b2a4a] text-[#e2c785] border border-slate-600'
                    : 'text-[#e2c785]'
                }`
              }
            >
              Panel Admin
            </NavLink>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-300 py-5 px-4 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="font-serif-institucional text-slate-900">BiblioNube</strong> · Sistema Institucional de Gestión Bibliotecaria
          </span>
          <span className="font-mono text-[11px] text-slate-500 flex items-center gap-2">
            <span>PostgreSQL (Supabase) + MongoDB Atlas</span>
            <span className="text-slate-300">|</span>
            <span className="font-semibold text-[#1b2a4a]">Created By Kinosaby</span>
          </span>
        </div>
      </footer>

      <AccountModal
        abierto={modalCuentaAbierto}
        onCerrar={() => setModalCuentaAbierto(false)}
      />
    </div>
  );
}
