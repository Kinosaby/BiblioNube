import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Landmark,
  Database,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  ArrowRight,
  Layers,
  MessageSquare,
  BarChart3,
  Lock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function WelcomePage() {
  const { usuario, estadoSistema, cambiarPerfilDemoRapido } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const handleAccesoDemo = async (rol) => {
    try {
      await cambiarPerfilDemoRapido(rol);
      notify(
        rol === 'bibliotecario'
          ? 'Sesión iniciada como Bibliotecaria (Elena Vargas).'
          : 'Sesión iniciada como Alumno (Carlos Ramírez).',
        'success'
      );
      navigate(rol === 'bibliotecario' ? '/admin/dashboard' : '/catalogo');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const pgEstado = estadoSistema?.bases_de_datos?.relacional_postgresql_supabase;
  const mongoEstado = estadoSistema?.bases_de_datos?.no_relacional_mongodb_atlas;

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-slate-900 flex flex-col">
      {/* Cintillo superior institucional */}
      <div className="bg-[#111c33] text-slate-300 text-[11px] border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between">
          <span>Dirección General de Bibliotecas y Servicios de Información Académica</span>
          <span className="font-mono text-[10px] text-slate-400 hidden sm:inline">
            SISTEMA HÍBRIDO DE GESTIÓN DOCUMENTAL Y TRANSACCIONAL
          </span>
        </div>
      </div>

      {/* Cabecera Institucional */}
      <header className="bg-[#1b2a4a] text-white border-b-4 border-[#b48a3e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-sm bg-[#111c33] border border-[#b48a3e] flex items-center justify-center text-[#e2c785]">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <span className="font-serif-institucional font-bold text-xl tracking-tight block leading-none text-white">
                BiblioNube
              </span>
              <span className="text-xs text-slate-300 tracking-wide block mt-1">
                Sistema Institucional de Gestión Bibliotecaria
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {usuario ? (
              <Link
                to={usuario.rol === 'bibliotecario' ? '/admin/dashboard' : '/catalogo'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#b48a3e] hover:bg-[#9a7430] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Ir a mi panel ({usuario.nombre})
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/catalogo"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-slate-500 text-slate-200 hover:bg-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Catálogo Público
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#b48a3e] hover:bg-[#9a7430] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Acceso al Sistema
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Cuerpo Principal Formal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Panel Principal de Presentación y Acceso */}
        <div className="bg-white border border-slate-300 rounded-sm shadow-xs overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Portal Institucional de Servicios Bibliotecarios
            </span>
            <span className="font-mono text-xs text-slate-500">
              Versión 1.0 · PostgreSQL + MongoDB
            </span>
          </div>

          <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#8b1e24]">
                  Control Bibliográfico y Circulación de Acervo
                </p>
                <h1 className="font-serif-institucional text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                  Sistema Automatizado de Gestión Bibliotecaria con Arquitectura de Datos Híbrida
                </h1>
                <p className="text-slate-700 text-sm leading-relaxed">
                  Plataforma académica para la catalogación de obras, control de inventario físico por
                  ejemplar, administración de préstamos y devoluciones sobre{' '}
                  <strong>PostgreSQL (Supabase)</strong>, articulada con evaluación documental de
                  acervo y bitácora de consultas sobre <strong>MongoDB Atlas</strong>.
                </p>
              </div>

              {/* Módulos de Acceso Institucional */}
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="p-5 rounded-sm bg-slate-50 border border-slate-300 border-t-4 border-t-[#1b2a4a] flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-semibold uppercase text-slate-500">
                        Módulo I · Personal
                      </span>
                      <ShieldCheck className="w-4 h-4 text-[#1b2a4a]" />
                    </div>
                    <h3 className="font-serif-institucional font-bold text-base text-slate-900">
                      Administración Bibliotecaria
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Gestión de catálogo, autores, clasificación temática, control de ejemplares
                      físicos, registro de préstamos, recepción de devoluciones y reportes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAccesoDemo('bibliotecario')}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Ingresar como Bibliotecario
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-5 rounded-sm bg-slate-50 border border-slate-300 border-t-4 border-t-[#2e5a44] flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-semibold uppercase text-slate-500">
                        Módulo II · Comunidad
                      </span>
                      <GraduationCap className="w-4 h-4 text-[#2e5a44]" />
                    </div>
                    <h3 className="font-serif-institucional font-bold text-base text-slate-900">
                      Catálogo de Consulta (OPAC)
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Búsqueda bibliográfica por título, autor, ISBN o categoría, verificación de
                      ejemplares disponibles en sala, préstamos vigentes y reseñas académicas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAccesoDemo('alumno')}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#2e5a44] hover:bg-[#204231] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Ingresar como Alumno
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Ficha Técnica de Infraestructura y Credenciales */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-300 rounded-sm p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-300 pb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#1b2a4a]" />
                  <h2 className="font-serif-institucional font-bold text-sm text-slate-900">
                    Ficha Técnica de Base de Datos
                  </h2>
                </div>
                <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-semibold uppercase bg-white border border-slate-300 text-slate-800">
                  {estadoSistema?.modo_demostracion ? 'Modo Demostración' : 'Nube Conectada'}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-sm bg-white border border-slate-300 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      1. Motor Relacional · PostgreSQL (Supabase)
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-700">
                      {pgEstado?.conectado ? 'CONECTADO' : 'LOCAL ACTIVO'}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Entidades: <code>usuarios</code>, <code>categorias</code>, <code>autores</code>,{' '}
                    <code>libros</code>, <code>libros_autores</code>, <code>ejemplares</code> y{' '}
                    <code>prestamos</code>.
                  </p>
                </div>

                <div className="p-3.5 rounded-sm bg-white border border-slate-300 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      2. Motor Documental · MongoDB Atlas
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-700">
                      {mongoEstado?.conectado ? 'CONECTADO' : 'LOCAL ACTIVO'}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Colecciones con esquema validado: <code>resenas</code> (comentarios y respuestas)
                    y <code>actividad</code> (eventos de búsqueda y consulta).
                  </p>
                </div>
              </div>

              {/* Tabla de Credenciales */}
              <div className="border border-slate-300 bg-white rounded-sm overflow-hidden">
                <div className="bg-slate-100 px-3.5 py-2 border-b border-slate-300 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  Credenciales Oficiales de Prueba
                </div>
                <table className="w-full text-left border-collapse text-[11px]">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-2 px-3 font-semibold text-slate-700">Bibliotecario</td>
                      <td className="py-2 px-3 font-mono text-slate-900">BIB-0001</td>
                      <td className="py-2 px-3 font-mono text-slate-600">Biblio2026!</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-slate-700">Alumno</td>
                      <td className="py-2 px-3 font-mono text-slate-900">ALU-202601</td>
                      <td className="py-2 px-3 font-mono text-slate-600">Biblio2026!</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Especificaciones Funcionales */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-sm bg-white border border-slate-300 space-y-2">
            <div className="flex items-center gap-2 text-[#1b2a4a]">
              <BookOpen className="w-4 h-4" />
              <h4 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900">
                Catalogación Normalizada
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Normalización en Primera Forma Normal (1FN) para múltiples autores por título y
              control individual de ejemplares mediante código de inventario.
            </p>
          </div>
          <div className="p-5 rounded-sm bg-white border border-slate-300 space-y-2">
            <div className="flex items-center gap-2 text-[#1b2a4a]">
              <Layers className="w-4 h-4" />
              <h4 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900">
                Control de Circulación
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Índice único parcial en PostgreSQL que impide el préstamo simultáneo de un mismo
              ejemplar físico y cálculo dinámico de préstamos vencidos.
            </p>
          </div>
          <div className="p-5 rounded-sm bg-white border border-slate-300 space-y-2">
            <div className="flex items-center gap-2 text-[#1b2a4a]">
              <MessageSquare className="w-4 h-4" />
              <h4 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900">
                Reseñas Académicas
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Almacenamiento documental en MongoDB Atlas con validación JSON Schema para
              evaluaciones de 1 a 5 puntos, descriptores y respuestas anidadas.
            </p>
          </div>
          <div className="p-5 rounded-sm bg-white border border-slate-300 space-y-2">
            <div className="flex items-center gap-2 text-[#1b2a4a]">
              <BarChart3 className="w-4 h-4" />
              <h4 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900">
                Estadística Consolidada
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Integración en el servidor de transacciones relacionales con bitácoras documentales de
              búsqueda y consulta de obras.
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-300 py-4 px-4 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="font-serif-institucional text-slate-900">BiblioNube</strong> · Sistema Institucional de Gestión Bibliotecaria
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            PostgreSQL (Supabase) · MongoDB Atlas · Express REST API
          </span>
        </div>
      </footer>
    </div>
  );
}
