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
      } catch {
        guardarToken('');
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

  const cerrarSesion = () => {
    guardarToken('');
    setUsuario(null);
  };

  const cambiarPerfilDemoRapido = async (rolDestino) => {
    const credencial =
      rolDestino === 'bibliotecario'
        ? 'elena.vargas@biblionube.edu.mx'
        : 'carlos.ramirez@alumno.biblionube.edu.mx';
    return iniciarSesion({
      identificador: credencial,
      password: 'Biblio2026!'
    });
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
        cerrarSesion,
        cambiarPerfilDemoRapido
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
