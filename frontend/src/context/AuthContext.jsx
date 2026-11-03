import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, guardarToken, obtenerTokenGuardado } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);
  const [estadoSistema, setEstadoSistema] = useState(null);

  const refrescarEstadoSistema = useCallback(async () => {
    try {
      const res = await api.sistema.obtenerEstado();
      setEstadoSistema(res);
    } catch {
      setEstadoSistema(null);
    }
  }, []);

  useEffect(() => {
    const handleSesionExpirada = () => {
      guardarToken('');
      setUsuario(null);
    };
    window.addEventListener('biblionube:sesion-expirada', handleSesionExpirada);
    return () => {
      window.removeEventListener('biblionube:sesion-expirada', handleSesionExpirada);
    };
  }, []);

  useEffect(() => {
    async function inicializar() {
      await refrescarEstadoSistema();
      const token = obtenerTokenGuardado();
      if (!token) {
        setCargandoAuth(false);
        return;
      }
      try {
        const res = await api.auth.me();
        setUsuario(res.usuario);
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          guardarToken('');
        }
        setUsuario(null);
      } finally {
        setCargandoAuth(false);
      }
    }
    inicializar();
  }, [refrescarEstadoSistema]);

  const iniciarSesion = async (credenciales) => {
    const res = await api.auth.login(credenciales);
    guardarToken(res.token);
    setUsuario(res.usuario);
    return res.usuario;
  };

  const registrarAlumno = async (datos) => {
    const res = await api.auth.registro(datos);
    guardarToken(res.token);
    setUsuario(res.usuario);
    return res.usuario;
  };

  const actualizarPerfil = async (datos) => {
    const res = await api.auth.actualizarPerfil(datos);
    if (res.token) {
      guardarToken(res.token);
    }
    setUsuario(res.usuario);
    return res.usuario;
  };

  const cambiarPassword = async (datos) => {
    const res = await api.auth.cambiarPassword(datos);
    return res;
  };

  const cerrarSesion = () => {
    api.auth.logout().catch(() => {});
    guardarToken('');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargandoAuth,
        estadoSistema,
        refrescarEstadoSistema,
        iniciarSesion,
        registrarAlumno,
        actualizarPerfil,
        cambiarPassword,
        cerrarSesion
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
