const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function obtenerTokenGuardado() {
  return localStorage.getItem('biblionube_token') || '';
}

export function guardarToken(token) {
  if (token) {
    localStorage.setItem('biblionube_token', token);
  } else {
    localStorage.removeItem('biblionube_token');
  }
}

export async function apiRequest(endpoint, options = {}) {
  const token = obtenerTokenGuardado();
  const headers = {
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = { ok: false, mensaje: 'Respuesta inválida del servidor.' };
  }

  if (!response.ok || payload?.ok === false) {
    if (
      endpoint !== '/auth/login' &&
      endpoint !== '/auth/cambiar-password' &&
      payload?.codigo !== 'PASSWORD_ACTUAL_INCORRECTO' &&
      (response.status === 401 || payload?.codigo === 'CUENTA_INACTIVA')
    ) {
      guardarToken('');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('biblionube:sesion-expirada'));
      }
    }
    const error = new Error(payload?.mensaje || `Error HTTP ${response.status}`);
    error.status = response.status;
    error.codigo = payload?.codigo || 'ERROR_API';
    error.detalles = payload?.detalles || null;
    throw error;
  }

  return payload;
}

export const api = {
  sistema: {
    obtenerEstado: () => apiRequest('/sistema/estado')
  },
  auth: {
    login: (credenciales) =>
      apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credenciales)
      }),
    registro: (datos) =>
      apiRequest('/auth/registro', {
        method: 'POST',
        body: JSON.stringify(datos)
      }),
    recuperarPassword: (datos) =>
      apiRequest('/auth/recuperar-password', {
        method: 'POST',
        body: JSON.stringify(typeof datos === 'string' ? { correo: datos } : datos)
      }),
    restablecerPassword: (datos) =>
      apiRequest('/auth/restablecer-password', {
        method: 'POST',
        body: JSON.stringify(datos)
      }),
    actualizarPerfil: (datos) =>
      apiRequest('/auth/perfil', {
        method: 'PUT',
        body: JSON.stringify(datos)
      }),
    cambiarPassword: (datos) =>
      apiRequest('/auth/cambiar-password', {
        method: 'PUT',
        body: JSON.stringify(datos)
      }),
    logout: () =>
      apiRequest('/auth/logout', {
        method: 'POST'
      }),
    me: () => apiRequest('/auth/me')
  },
  libros: {
    listar: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.append(k, v);
      });
      const query = qs.toString() ? `?${qs.toString()}` : '';
      return apiRequest(`/libros${query}`);
    },
    obtenerDetalle: (id) => apiRequest(`/libros/${id}`),
    crear: (datos) =>
      apiRequest('/libros', {
        method: 'POST',
        body: JSON.stringify(datos)
      }),
    actualizar: (id, datos) =>
      apiRequest(`/libros/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos)
      }),
    eliminar: (id) =>
      apiRequest(`/libros/${id}`, {
        method: 'DELETE'
      }),
    listarEjemplares: (id) => apiRequest(`/libros/${id}/ejemplares`),
    listarResenas: (id) => apiRequest(`/libros/${id}/resenas`),
    publicarResena: (id, datos) =>
      apiRequest(`/libros/${id}/resenas`, {
        method: 'POST',
        body: JSON.stringify(datos)
      })
  },
  resenas: {
    responder: (resenaId, comentario) =>
      apiRequest(`/resenas/${resenaId}/respuestas`, {
        method: 'POST',
        body: JSON.stringify({ comentario })
      })
  },
  autores: {
    listar: () => apiRequest('/autores'),
    crear: (nombre) =>
      apiRequest('/autores', {
        method: 'POST',
        body: JSON.stringify({ nombre })
      }),
    actualizar: (id, nombre) =>
      apiRequest(`/autores/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ nombre })
      }),
    eliminar: (id) =>
      apiRequest(`/autores/${id}`, {
        method: 'DELETE'
      })
  },
  categorias: {
    listar: () => apiRequest('/categorias'),
    crear: (nombre) =>
      apiRequest('/categorias', {
        method: 'POST',
        body: JSON.stringify({ nombre })
      }),
    actualizar: (id, nombre) =>
      apiRequest(`/categorias/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ nombre })
      }),
    eliminar: (id) =>
      apiRequest(`/categorias/${id}`, {
        method: 'DELETE'
      })
  },
  ejemplares: {
    listar: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.append(k, v);
      });
      const query = qs.toString() ? `?${qs.toString()}` : '';
      return apiRequest(`/ejemplares${query}`);
    },
    crear: (datos) =>
      apiRequest('/ejemplares', {
        method: 'POST',
        body: JSON.stringify(datos)
      }),
    actualizar: (id, datos) =>
      apiRequest(`/ejemplares/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos)
      }),
    eliminar: (id) =>
      apiRequest(`/ejemplares/${id}`, {
        method: 'DELETE'
      })
  },
  prestamos: {
    listar: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.append(k, v);
      });
      const query = qs.toString() ? `?${qs.toString()}` : '';
      return apiRequest(`/prestamos${query}`);
    },
    listarVencidos: () => apiRequest('/prestamos/vencidos'),
    crear: (datos) =>
      apiRequest('/prestamos', {
        method: 'POST',
        body: JSON.stringify(datos)
      }),
    registrarDevolucion: (id, fecha_devolucion) =>
      apiRequest(`/prestamos/${id}/devolucion`, {
        method: 'PATCH',
        body: JSON.stringify(fecha_devolucion ? { fecha_devolucion } : {})
      })
  },
  usuarios: {
    listar: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.append(k, v);
      });
      const query = qs.toString() ? `?${qs.toString()}` : '';
      return apiRequest(`/usuarios${query}`);
    },
    crear: (datos) =>
      apiRequest('/usuarios', {
        method: 'POST',
        body: JSON.stringify(datos)
      }),
    actualizar: (id, datos) =>
      apiRequest(`/usuarios/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos)
      }),
    listarPrestamos: (id) => apiRequest(`/usuarios/${id}/prestamos`)
  },
  actividad: {
    registrar: (tipo, detalle) =>
      apiRequest('/actividad', {
        method: 'POST',
        body: JSON.stringify({ tipo, detalle })
      })
  },
  estadisticas: {
    obtener: () => apiRequest('/estadisticas')
  }
};
