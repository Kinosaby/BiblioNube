import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import {
  Landmark,
  Lock,
  Mail,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api } from '../../api/client.js';

export default function LoginPage() {
  const { usuario, iniciarSesion, registrarAlumno, cerrarSesion } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const modoParam = searchParams.get('modo');
  const [modo, setModo] = useState(
    ['login', 'registro', 'recuperar'].includes(modoParam) ? modoParam : 'login'
  );
  const [cargando, setCargando] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  // Estado Login
  const [identificador, setIdentificador] = useState('');
  const [password, setPassword] = useState('');

  // Estado Registro Alumno
  const [formRegistro, setFormRegistro] = useState({
    matricula: '',
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    confirmarPassword: ''
  });

  // Estado Recuperación y Restablecimiento de Contraseña (2 pasos reales)
  const [correoRecuperar, setCorreoRecuperar] = useState('');
  const [matriculaRecuperar, setMatriculaRecuperar] = useState('');
  const [usuarioVerificado, setUsuarioVerificado] = useState(null);
  const [resetTokenRecuperar, setResetTokenRecuperar] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarNuevaPassword, setConfirmarNuevaPassword] = useState('');
  const [mensajeRecuperar, setMensajeRecuperar] = useState('');

  useEffect(() => {
    if (['login', 'registro', 'recuperar'].includes(modoParam)) {
      setModo(modoParam);
    }
  }, [modoParam]);

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);
    setSearchParams({ modo: nuevoModo }, { replace: true });
    setUsuarioVerificado(null);
    setResetTokenRecuperar('');
    setMensajeRecuperar('');
  };

  const resolverRutaPostLogin = (user) => {
    const origen = location.state?.from?.pathname;
    const search = location.state?.from?.search || '';
    if (origen && origen !== '/login' && origen !== '/') {
      if (origen.startsWith('/admin') && user.rol !== 'bibliotecario') {
        return '/catalogo';
      }
      return `${origen}${search}`;
    }
    return user.rol === 'bibliotecario' ? '/admin/dashboard' : '/catalogo';
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    try {
      const user = await iniciarSesion({ identificador, password });
      notify(`Bienvenido(a), ${user.nombre} ${user.apellidos}.`, 'success', 'Sesión iniciada');
      navigate(resolverRutaPostLogin(user), { replace: true });
    } catch (err) {
      notify(err.message, 'error', 'Error de autenticación');
    } finally {
      setCargando(false);
    }
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    if (!/^[0-9]+$/.test(formRegistro.matricula)) {
      notify(
        'La matrícula de alumno debe contener únicamente números (sin letras ni símbolos).',
        'error',
        'Validación'
      );
      return;
    }
    if (formRegistro.password !== formRegistro.confirmarPassword) {
      notify('Las contraseñas ingresadas no coinciden.', 'error', 'Validación');
      return;
    }
    setCargando(true);
    try {
      const user = await registrarAlumno({
        matricula: formRegistro.matricula,
        nombre: formRegistro.nombre,
        apellidos: formRegistro.apellidos,
        correo: formRegistro.correo,
        password: formRegistro.password
      });
      notify(`Cuenta creada exitosamente para ${user.nombre} ${user.apellidos}.`, 'success', 'Registro completado');
      navigate(resolverRutaPostLogin(user), { replace: true });
    } catch (err) {
      notify(err.message, 'error', 'Error en el registro');
    } finally {
      setCargando(false);
    }
  };

  const handleVerificarCuentaRecuperar = async (e) => {
    e.preventDefault();
    setCargando(true);
    setMensajeRecuperar('');
    try {
      const res = await api.auth.recuperarPassword({
        correo: correoRecuperar,
        matricula: matriculaRecuperar
      });
      setUsuarioVerificado(res.usuario || { correo: correoRecuperar, matricula: matriculaRecuperar });
      setResetTokenRecuperar(res.reset_token || '');
      setMensajeRecuperar(res.mensaje);
      notify('Identidad verificada. Defina su nueva contraseña.', 'info');
    } catch (err) {
      notify(err.message, 'error', 'Verificación fallida');
    } finally {
      setCargando(false);
    }
  };

  const handleRestablecerPassword = async (e) => {
    e.preventDefault();
    if (nuevaPassword !== confirmarNuevaPassword) {
      notify('La nueva contraseña y su confirmación no coinciden.', 'error');
      return;
    }
    setCargando(true);
    try {
      const res = await api.auth.restablecerPassword({
        correo: correoRecuperar,
        matricula: matriculaRecuperar,
        nueva_password: nuevaPassword,
        ...(resetTokenRecuperar ? { reset_token: resetTokenRecuperar } : {})
      });
      notify(res.mensaje, 'success', 'Contraseña restablecida');
      setIdentificador(correoRecuperar);
      setPassword('');
      setNuevaPassword('');
      setConfirmarNuevaPassword('');
      cambiarModo('login');
    } catch (err) {
      notify(err.message, 'error', 'Error al restablecer');
    } finally {
      setCargando(false);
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
          {/* Aviso si ya existe una sesión activa */}
          {usuario && (
            <div className="bg-white border border-slate-300 border-l-4 border-l-[#2e5a44] rounded-sm p-4 shadow-2xs flex items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-bold text-slate-900">
                  Sesión activa: {usuario.nombre} {usuario.apellidos}
                </p>
                <p className="text-slate-600 font-mono text-[11px]">
                  {usuario.matricula} · {usuario.rol === 'bibliotecario' ? 'Bibliotecario' : 'Alumno'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={usuario.rol === 'bibliotecario' ? '/admin/dashboard' : '/catalogo'}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#1b2a4a] text-white text-xs font-semibold"
                >
                  Continuar
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={cerrarSesion}
                  title="Cerrar sesión actual"
                  className="p-1.5 rounded-sm border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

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
                onClick={() => cambiarModo('login')}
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
                onClick={() => cambiarModo('registro')}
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
                onClick={() => cambiarModo('recuperar')}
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
                        autoComplete="username"
                        value={identificador}
                        onChange={(e) => setIdentificador(e.target.value)}
                        placeholder="Correo institucional o matrícula"
                        className="w-full pl-9 pr-3.5 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Contraseña
                      </label>
                      <button
                        type="button"
                        onClick={() => cambiarModo('recuperar')}
                        className="text-[11px] font-semibold text-[#1b2a4a] hover:underline cursor-pointer"
                      >
                        ¿Olvidó su contraseña?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={mostrarPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-9 pr-10 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarPassword((v) => !v)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                        tabIndex={-1}
                      >
                        {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={cargando}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {cargando ? 'Verificando credenciales...' : 'Ingresar al Sistema'}
                  </button>

                  <div className="pt-3 border-t border-slate-200 text-center text-xs text-slate-600">
                    ¿Es alumno de nuevo ingreso?{' '}
                    <button
                      type="button"
                      onClick={() => cambiarModo('registro')}
                      className="font-semibold text-[#1b2a4a] hover:underline cursor-pointer"
                    >
                      Registre su cuenta aquí
                    </button>
                  </div>
                </form>
              )}

              {modo === 'registro' && (
                <form onSubmit={handleRegistro} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Matrícula Escolar * (solo números)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]+"
                      title="La matrícula escolar debe contener únicamente números"
                      required
                      maxLength={20}
                      value={formRegistro.matricula}
                      onChange={(e) =>
                        setFormRegistro({
                          ...formRegistro,
                          matricula: e.target.value.replace(/\D/g, '')
                        })
                      }
                      placeholder="Ej. 2430036 (solo números)"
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
                        placeholder="Nombre(s)"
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
                        placeholder="Apellidos"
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
                      placeholder="usuario@institucion.edu.mx"
                      className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Contraseña * (mín. 6)
                      </label>
                      <input
                        type={mostrarPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={formRegistro.password}
                        onChange={(e) =>
                          setFormRegistro({ ...formRegistro, password: e.target.value })
                        }
                        placeholder="••••••••"
                        className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Confirmar Clave *
                      </label>
                      <input
                        type={mostrarPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={formRegistro.confirmarPassword}
                        onChange={(e) =>
                          setFormRegistro({ ...formRegistro, confirmarPassword: e.target.value })
                        }
                        placeholder="••••••••"
                        className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                      />
                    </div>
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
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-slate-700 bg-slate-50 border border-slate-300 p-3 rounded-sm text-xs">
                    <KeyRound className="w-4 h-4 shrink-0 text-[#1b2a4a]" />
                    <span>
                      Verifique su identidad con su correo institucional y matrícula para definir
                      una nueva contraseña de acceso.
                    </span>
                  </div>

                  {!usuarioVerificado ? (
                    <form onSubmit={handleVerificarCuentaRecuperar} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Correo Institucional Registrado *
                        </label>
                        <input
                          type="email"
                          required
                          value={correoRecuperar}
                          onChange={(e) => setCorreoRecuperar(e.target.value)}
                          placeholder="usuario@institucion.edu.mx"
                          className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Matrícula / Identificador *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={20}
                          value={matriculaRecuperar}
                          onChange={(e) => setMatriculaRecuperar(e.target.value.toUpperCase())}
                          placeholder="Matrícula registrada"
                          className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#1b2a4a]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={cargando}
                        className="w-full py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {cargando ? 'Verificando expediente...' : 'Verificar Identidad'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleRestablecerPassword} className="space-y-3.5">
                      <div className="p-3 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{mensajeRecuperar}</span>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Nueva Contraseña * (mín. 6 caracteres)
                        </label>
                        <input
                          type={mostrarPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={nuevaPassword}
                          onChange={(e) => setNuevaPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Confirmar Nueva Contraseña *
                        </label>
                        <input
                          type={mostrarPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={confirmarNuevaPassword}
                          onChange={(e) => setConfirmarNuevaPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setUsuarioVerificado(null)}
                          className="px-3.5 py-2.5 rounded-sm border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Atrás
                        </button>
                        <button
                          type="submit"
                          disabled={cargando}
                          className="flex-1 py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {cargando ? 'Guardando...' : 'Guardar Nueva Contraseña'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-white border-t border-slate-300 py-3.5 px-4 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="font-serif-institucional text-slate-900">BiblioNube</strong> · Sistema Institucional de Gestión Bibliotecaria
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#1b2a4a]">
            Created By Kinosaby
          </span>
        </div>
      </footer>
    </div>
  );
}
