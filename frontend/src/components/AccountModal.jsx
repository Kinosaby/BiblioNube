import React, { useState, useEffect } from 'react';
import { X, User, KeyRound, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AccountModal({ abierto, onCerrar }) {
  const { usuario, actualizarPerfil, cambiarPassword } = useAuth();
  const { notify } = useToast();

  const [pestana, setPestana] = useState('perfil'); // 'perfil' | 'password'
  const [guardando, setGuardando] = useState(false);

  const [formPerfil, setFormPerfil] = useState({
    matricula: '',
    nombre: '',
    apellidos: '',
    correo: ''
  });

  const [formPassword, setFormPassword] = useState({
    password_actual: '',
    nueva_password: '',
    confirmar_password: ''
  });
  const [mostrarPassword, setMostrarPassword] = useState(false);

  useEffect(() => {
    if (usuario && abierto) {
      setFormPerfil({
        matricula: usuario.matricula || '',
        nombre: usuario.nombre || '',
        apellidos: usuario.apellidos || '',
        correo: usuario.correo || ''
      });
      setFormPassword({
        password_actual: '',
        nueva_password: '',
        confirmar_password: ''
      });
      setPestana('perfil');
    }
  }, [usuario, abierto]);

  if (!abierto || !usuario) return null;

  const handleGuardarPerfil = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await actualizarPerfil(formPerfil);
      notify('Datos de su cuenta actualizados correctamente.', 'success');
      onCerrar();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const handleCambiarPassword = async (e) => {
    e.preventDefault();
    if (formPassword.nueva_password !== formPassword.confirmar_password) {
      notify('La nueva contraseña y su confirmación no coinciden.', 'error');
      return;
    }
    setGuardando(true);
    try {
      const res = await cambiarPassword({
        password_actual: formPassword.password_actual,
        nueva_password: formPassword.nueva_password
      });
      notify(res.mensaje || 'Contraseña actualizada correctamente.', 'success');
      setFormPassword({
        password_actual: '',
        nueva_password: '',
        confirmar_password: ''
      });
      onCerrar();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 text-slate-900">
      <div className="bg-white rounded-sm border border-slate-300 border-t-4 border-t-[#1b2a4a] shadow-lg max-w-md w-full overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-serif-institucional font-bold text-slate-900 text-sm">
              Mi Cuenta Institucional
            </h3>
            <p className="text-[11px] font-mono text-slate-500">
              {usuario.matricula} · {usuario.rol === 'bibliotecario' ? 'Bibliotecario' : 'Alumno'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pestañas */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-100 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setPestana('perfil')}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-r border-slate-200 cursor-pointer ${
              pestana === 'perfil'
                ? 'bg-white text-[#1b2a4a] border-b-2 border-b-[#1b2a4a]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Datos Personales
          </button>
          <button
            type="button"
            onClick={() => setPestana('password')}
            className={`py-2.5 flex items-center justify-center gap-1.5 cursor-pointer ${
              pestana === 'password'
                ? 'bg-white text-[#1b2a4a] border-b-2 border-b-[#1b2a4a]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Cambiar Contraseña
          </button>
        </div>

        {pestana === 'perfil' ? (
          <form onSubmit={handleGuardarPerfil} className="p-5 space-y-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Matrícula / Identificador *
              </label>
              <input
                type="text"
                required
                maxLength={20}
                disabled={usuario.rol !== 'bibliotecario'}
                value={formPerfil.matricula}
                onChange={(e) =>
                  setFormPerfil({ ...formPerfil, matricula: e.target.value.toUpperCase() })
                }
                className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#1b2a4a] disabled:bg-slate-100 disabled:text-slate-500"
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
                  value={formPerfil.nombre}
                  onChange={(e) => setFormPerfil({ ...formPerfil, nombre: e.target.value })}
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
                  value={formPerfil.apellidos}
                  onChange={(e) => setFormPerfil({ ...formPerfil, apellidos: e.target.value })}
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
                value={formPerfil.correo}
                onChange={(e) => setFormPerfil({ ...formPerfil, correo: e.target.value })}
                className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onCerrar}
                className="px-4 py-1.5 rounded-sm border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="px-4 py-1.5 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {guardando ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCambiarPassword} className="p-5 space-y-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Contraseña Actual *
              </label>
              <div className="relative">
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  required
                  value={formPassword.password_actual}
                  onChange={(e) =>
                    setFormPassword({ ...formPassword, password_actual: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full pl-3 pr-9 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword((v) => !v)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Nueva Contraseña * (mín. 6 caracteres)
              </label>
              <input
                type={mostrarPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={formPassword.nueva_password}
                onChange={(e) =>
                  setFormPassword({ ...formPassword, nueva_password: e.target.value })
                }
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
                value={formPassword.confirmar_password}
                onChange={(e) =>
                  setFormPassword({ ...formPassword, confirmar_password: e.target.value })
                }
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onCerrar}
                className="px-4 py-1.5 rounded-sm border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="px-4 py-1.5 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {guardando ? 'Actualizando...' : 'Actualizar Contraseña'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

