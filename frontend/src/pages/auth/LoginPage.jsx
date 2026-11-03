import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Landmark,
  Lock,
  Mail,
  KeyRound,
  ShieldCheck,
  GraduationCap,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api } from '../../api/client.js';

export default function LoginPage() {
  const { iniciarSesion, registrarAlumno } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [modo, setModo] = useState('login'); // 'login' | 'registro' | 'recuperar'
  const [cargando, setCargando] = useState(false);

  // Estado Login
  const [identificador, setIdentificador] = useState('');
  const [password, setPassword] = useState('');

  // Estado Registro Alumno
  const [formRegistro, setFormRegistro] = useState({
    matricula: '',
    nombre: '',
    apellidos: '',
    correo: '',
    password: ''
  });

  // Estado Recuperación
  const [correoRecuperar, setCorreoRecuperar] = useState('');
  const [respuestaRecuperar, setRespuestaRecuperar] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    try {
      const user = await iniciarSesion({ identificador, password });
      notify(`Bienvenido(a), ${user.nombre} ${user.apellidos}.`, 'success', 'Sesión iniciada');
      navigate(user.rol === 'bibliotecario' ? '/admin/dashboard' : '/catalogo');
    } catch (err) {
      notify(err.message, 'error', 'Error de autenticación');
    } finally {
      setCargando(false);
    }
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    setCargando(true);
    try {
      const user = await registrarAlumno(formRegistro);
      notify(`Cuenta creada exitosamente para ${user.nombre}.`, 'success', 'Registro completado');
      navigate('/catalogo');
    } catch (err) {
      notify(err.message, 'error', 'Error en el registro');
    } finally {
      setCargando(false);
    }
  };

  const handleRecuperar = async (e) => {
    e.preventDefault();
    setCargando(true);
    setRespuestaRecuperar(null);
    try {
      const res = await api.auth.recuperarPassword(correoRecuperar);
      setRespuestaRecuperar(res.mensaje);
      notify('Solicitud de recuperación procesada.', 'info');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  };

  const rellenarDemo = (rol) => {
    setModo('login');
    if (rol === 'bibliotecario') {
      setIdentificador('elena.vargas@biblionube.edu.mx');
      setPassword('Biblio2026!');
    } else {
      setIdentificador('carlos.ramirez@alumno.biblionube.edu.mx');
      setPassword('Biblio2026!');
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7] flex flex-col">
      {/* Cabecera Institucional */}
      <header className="bg-[#1b2a4a] text-white border-b-4 border-[#b48a3e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-[#111c33] border border-[#b48a3e] flex items-center justify-center text-[#e2c785]">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif-institucional font-bold text-base tracking-tight block leading-none">
                BiblioNube
              </span>
              <span className="text-[10px] text-slate-300 uppercase tracking-widest block mt-0.5">
                Servicio de Autenticación Institucional
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4 text-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Portal Principal
            </Link>
            <Link
              to="/catalogo"
              className="text-[#e2c785] hover:underline font-medium"
            >
              Catálogo Público →
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full mx-auto space-y-5">
          {/* Contenedor Principal Formal */}
          <div className="bg-white rounded-sm border border-slate-300 border-t-4 border-t-[#1b2a4a] shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h1 className="font-serif-institucional text-lg font-bold text-slate-900">
                Control de Acceso al Sistema
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Identifíquese con su matrícula o correo electrónico institucional.
              </p>
            </div>

            {/* Pestañas sobrias */}
            <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-100 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setModo('login')}
                className={`py-2.5 border-r border-slate-200 transition-colors cursor-pointer ${
                  modo === 'login'
                    ? 'bg-white text-[#1b2a4a] border-b-2 border-b-[#1b2a4a]'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => setModo('registro')}
                className={`py-2.5 border-r border-slate-200 transition-colors cursor-pointer ${
                  modo === 'registro'
                    ? 'bg-white text-[#1b2a4a] border-b-2 border-b-[#1b2a4a]'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Alta de Alumno
              </button>
              <button
                type="button"
                onClick={() => setModo('recuperar')}
                className={`py-2.5 transition-colors cursor-pointer ${
                  modo === 'recuperar'
                    ? 'bg-white text-[#1b2a4a] border-b-2 border-b-[#1b2a4a]'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Recuperar Clave
              </button>
            </div>

            <div className="p-6 text-slate-900">
              {modo === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Correo Institucional o Matrícula
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={identificador}
                        onChange={(e) => setIdentificador(e.target.value)}
                        placeholder="elena.vargas@biblionube.edu.mx o ALU-202601"
                        className="w-full pl-9 pr-3.5 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Contraseña
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-9 pr-3.5 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={cargando}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {cargando ? 'Verificando credenciales...' : 'Ingresar al Sistema'}
                  </button>

                  {/* Botones de autocompletado formal */}
                  <div className="pt-4 mt-4 border-t border-slate-200 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Cargar credenciales de evaluación:
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => rellenarDemo('bibliotecario')}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#1b2a4a]" />
                        Bibliotecario
                      </button>
                      <button
                        type="button"
                        onClick={() => rellenarDemo('alumno')}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-[#2e5a44]" />
                        Alumno
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {modo === 'registro' && (
                <form onSubmit={handleRegistro} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Matrícula Escolar *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={20}
                      value={formRegistro.matricula}
                      onChange={(e) =>
                        setFormRegistro({ ...formRegistro, matricula: e.target.value.toUpperCase() })
                      }
                      placeholder="ALU-202699"
                      className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#1b2a4a]"
                    />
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
                        value={formRegistro.nombre}
                        onChange={(e) => setFormRegistro({ ...formRegistro, nombre: e.target.value })}
                        placeholder="Andrea"
                        className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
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
                        value={formRegistro.apellidos}
                        onChange={(e) =>
                          setFormRegistro({ ...formRegistro, apellidos: e.target.value })
                        }
                        placeholder="López Vega"
                        className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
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
                      value={formRegistro.correo}
                      onChange={(e) => setFormRegistro({ ...formRegistro, correo: e.target.value })}
                      placeholder="andrea.lopez@alumno.biblionube.edu.mx"
                      className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Contraseña * (mín. 6 caracteres)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={formRegistro.password}
                      onChange={(e) => setFormRegistro({ ...formRegistro, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={cargando}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {cargando ? 'Procesando alta...' : 'Registrar Cuenta de Alumno'}
                  </button>
                </form>
              )}

              {modo === 'recuperar' && (
                <form onSubmit={handleRecuperar} className="space-y-4">
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 border border-slate-300 p-3 rounded-sm text-xs">
                    <KeyRound className="w-4 h-4 shrink-0 text-[#1b2a4a]" />
                    <span>
                      Restablecimiento de credenciales mediante servicio de directorio{' '}
                      <strong>Supabase Auth</strong>.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Correo Institucional Registrado
                    </label>
                    <input
                      type="email"
                      required
                      value={correoRecuperar}
                      onChange={(e) => setCorreoRecuperar(e.target.value)}
                      placeholder="carlos.ramirez@alumno.biblionube.edu.mx"
                      className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={cargando}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {cargando ? 'Procesando solicitud...' : 'Solicitar Restablecimiento'}
                  </button>

                  {respuestaRecuperar && (
                    <div className="p-3.5 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs leading-relaxed flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{respuestaRecuperar}</span>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
