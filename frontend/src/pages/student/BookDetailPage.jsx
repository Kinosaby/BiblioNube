import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Layers,
  MessageSquare,
  Send,
  Reply,
  Tag
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import BookCoverPlaceholder from '../../components/BookCoverPlaceholder.jsx';

export default function BookDetailPage() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const { notify } = useToast();

  const [libro, setLibro] = useState(null);
  const [cargando, setCargando] = useState(true);
  const visitadoRef = useRef(null);

  // Formulario de Nueva Reseña (MongoDB)
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [etiquetasTexto, setEtiquetasTexto] = useState('');
  const [publicandoResena, setPublicandoResena] = useState(false);

  // Formulario de Respuesta a una Reseña
  const [resenaRespondiendoId, setResenaRespondiendoId] = useState(null);
  const [textoRespuesta, setTextoRespuesta] = useState('');
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);

  const cargarLibro = useCallback(async () => {
    try {
      const res = await api.libros.obtenerDetalle(id);
      setLibro(res.datos);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [id, notify]);

  useEffect(() => {
    cargarLibro();
  }, [id, cargarLibro]);

  useEffect(() => {
    if (
      usuario &&
      libro &&
      Number(libro.id) === Number(id) &&
      visitadoRef.current !== String(id)
    ) {
      visitadoRef.current = String(id);
      api.actividad.registrar('visita', { libro_id: Number(id) }).catch(() => {});
    }
  }, [id, usuario, libro]);

  const handlePublicarResena = async (e) => {
    e.preventDefault();
    if (!usuario) {
      notify('Debe iniciar sesión para publicar una reseña.', 'warning');
      return;
    }
    setPublicandoResena(true);
    try {
      const etiquetas = etiquetasTexto
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await api.libros.publicarResena(id, {
        calificacion: Number(calificacion),
        comentario,
        etiquetas
      });
      notify('Reseña registrada en la colección documental.', 'success');
      setComentario('');
      setEtiquetasTexto('');
      setCalificacion(5);
      await cargarLibro();
    } catch (err) {
      notify(err.message, 'error', 'Error al publicar reseña');
    } finally {
      setPublicandoResena(false);
    }
  };

  const handleEnviarRespuesta = async (e, resenaId) => {
    e.preventDefault();
    if (!textoRespuesta.trim()) return;
    setEnviandoRespuesta(true);
    try {
      await api.resenas.responder(resenaId, textoRespuesta.trim());
      notify('Comentario de respuesta registrado.', 'success');
      setResenaRespondiendoId(null);
      setTextoRespuesta('');
      await cargarLibro();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setEnviandoRespuesta(false);
    }
  };

  if (cargando) {
    return (
      <div className="py-20 text-center text-sm text-slate-600 bg-white border border-slate-300 rounded-sm">
        Consultando ficha catalográfica (PostgreSQL) y reseñas documentales (MongoDB)...
      </div>
    );
  }

  if (!libro) {
    return (
      <div className="py-20 text-center space-y-3 bg-white border border-slate-300 rounded-sm">
        <p className="font-serif-institucional text-base font-bold text-slate-800">
          Registro bibliográfico no localizado
        </p>
        <Link to="/catalogo" className="text-xs text-[#1b2a4a] font-semibold uppercase">
          ← Volver al catálogo general
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/catalogo"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#1b2a4a] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al catálogo general
      </Link>

      {/* Ficha Catalográfica Principal */}
      <div className="bg-white rounded-sm border border-slate-300 border-t-4 border-t-[#1b2a4a] overflow-hidden shadow-xs">
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Ficha Catalográfica · Registro #{libro.id}
          </span>
          <span className="font-mono text-xs text-slate-600">
            ISBN: {libro.isbn || 'No asignado'}
          </span>
        </div>

        <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <BookCoverPlaceholder libro={libro} className="h-72 sm:h-80" />
          </div>

          <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold uppercase tracking-wider">
                  {libro.categoria_nombre}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-amber-50 border border-amber-300 text-amber-900 text-xs font-mono font-semibold">
                  <Star className="w-3.5 h-3.5 fill-[#b48a3e] text-[#b48a3e]" />
                  Promedio:{' '}
                  {libro.calificacion_promedio > 0 ? `${libro.calificacion_promedio} / 5` : 'S/C'} (
                  {libro.total_resenas} reseñas)
                </span>
              </div>

              <h1 className="font-serif-institucional text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                {libro.titulo}
              </h1>

              {/* Tabla de datos catalográficos */}
              <div className="border border-slate-300 rounded-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <th className="py-2.5 px-4 bg-slate-50 text-slate-600 uppercase font-semibold w-40 border-r border-slate-200">
                        Autor(es)
                      </th>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">
                        {(libro.autores || []).map((a) => a.nombre).join('; ')}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 px-4 bg-slate-50 text-slate-600 uppercase font-semibold border-r border-slate-200">
                        Editorial
                      </th>
                      <td className="py-2.5 px-4 text-slate-800">
                        {libro.editorial || 'No especificada'}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 px-4 bg-slate-50 text-slate-600 uppercase font-semibold border-r border-slate-200">
                        Año de Edición
                      </th>
                      <td className="py-2.5 px-4 font-mono text-slate-800">
                        {libro.anio_publicacion || 'S/A'}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 px-4 bg-slate-50 text-slate-600 uppercase font-semibold border-r border-slate-200">
                        Clasificación
                      </th>
                      <td className="py-2.5 px-4 text-slate-800">{libro.categoria_nombre}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Existencias y Ejemplares Físicos */}
            <div className="space-y-2.5">
              <h3 className="font-serif-institucional font-bold text-sm text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#1b2a4a]" />
                Existencias e Inventario de Ejemplares ({libro.ejemplares_disponibles} disponibles de{' '}
                {libro.total_ejemplares})
              </h3>

              <div className="border border-slate-300 rounded-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 uppercase border-b border-slate-300">
                      <th className="py-2 px-3 font-semibold">Código de Inventario</th>
                      <th className="py-2 px-3 font-semibold">Núm. Ejemplar</th>
                      <th className="py-2 px-3 font-semibold text-right">Situación en Sala</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(libro.ejemplares || []).length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-4 px-3 text-center text-slate-500">
                          Aún no hay ejemplares físicos dados de alta para esta obra.
                        </td>
                      </tr>
                    ) : (
                      (libro.ejemplares || []).map((ej) => (
                        <tr key={ej.id}>
                          <td className="py-2 px-3 font-mono font-bold text-slate-900">
                            {ej.codigo_inventario}
                          </td>
                          <td className="py-2 px-3 font-mono text-slate-600">Ejemplar #{ej.id}</td>
                          <td className="py-2 px-3 text-right">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-sm font-semibold uppercase text-[10px] border ${
                                ej.estado === 'disponible'
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                  : ej.estado === 'prestado'
                                  ? 'bg-slate-100 border-slate-300 text-slate-800'
                                  : ej.estado === 'mantenimiento'
                                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                                  : 'bg-red-50 border-red-300 text-red-900'
                              }`}
                            >
                              {ej.estado}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sección Documental: Reseñas y Respuestas Anidadas */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Formulario para Publicar Reseña */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-xs sticky top-24">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
              <h3 className="font-serif-institucional font-bold text-sm text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#1b2a4a]" />
                Registrar Reseña Académica
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Almacenamiento documental en colección <code>resenas</code> (MongoDB Atlas).
              </p>
            </div>

            <div className="p-5">
              {!usuario ? (
                <div className="p-4 rounded-sm bg-slate-50 border border-slate-300 text-xs text-slate-700 space-y-3">
                  <p>
                    Es necesario iniciar sesión con su cuenta institucional para registrar una
                    reseña sobre esta obra.
                  </p>
                  <Link
                    to="/login"
                    className="inline-block px-4 py-2 rounded-sm bg-[#1b2a4a] text-white font-semibold uppercase tracking-wider text-[11px]"
                  >
                    Iniciar Sesión
                  </Link>
                </div>
              ) : (
                <form onSubmit={handlePublicarResena} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Evaluación (1 a 5 puntos) *
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setCalificacion(num)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-sm border text-xs font-mono font-bold transition-colors cursor-pointer ${
                            calificacion >= num
                              ? 'bg-amber-50 border-[#b48a3e] text-slate-900'
                              : 'bg-white border-slate-300 text-slate-400'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              calificacion >= num ? 'fill-[#b48a3e] text-[#b48a3e]' : ''
                            }`}
                          />
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Comentario Bibliográfico *
                      </label>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {comentario.length} / 1000
                      </span>
                    </div>
                    <textarea
                      required
                      rows={4}
                      maxLength={1000}
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      placeholder="Redacte su apreciación académica sobre la pertinencia, rigor y utilidad de la obra..."
                      className="w-full p-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#1b2a4a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-[#1b2a4a]" />
                      Descriptores Temáticos (separados por coma)
                    </label>
                    <input
                      type="text"
                      value={etiquetasTexto}
                      onChange={(e) => setEtiquetasTexto(e.target.value)}
                      placeholder="ej. algoritmos, bases-de-datos, bibliografia-basica"
                      className="w-full px-3 py-2 rounded-sm border border-slate-300 text-xs focus:outline-none focus:border-[#1b2a4a]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={publicandoResena}
                    className="w-full py-2.5 px-4 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {publicandoResena ? 'Registrando...' : 'Publicar Reseña'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Lista de Reseñas y Respuestas Anidadas */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-300 rounded-sm px-5 py-3 flex items-center justify-between">
            <h3 className="font-serif-institucional font-bold text-sm text-slate-900">
              Reseñas y Comentarios Registrados ({libro.resenas?.length || 0})
            </h3>
            <span className="text-[11px] font-mono text-slate-500">MongoDB · resenas</span>
          </div>

          {(libro.resenas || []).length === 0 ? (
            <div className="bg-white rounded-sm border border-slate-300 p-10 text-center text-xs text-slate-600">
              No existen reseñas registradas para esta obra hasta el momento.
            </div>
          ) : (
            libro.resenas.map((r) => (
              <div
                key={r._id}
                className="bg-white rounded-sm border border-slate-300 p-5 shadow-2xs space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {r.usuario?.nombre} {r.usuario?.apellidos}
                      </span>
                      <span className="px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-700 text-[10px] font-mono">
                        {r.usuario?.matricula}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Fecha:{' '}
                      {new Date(r.creado_en).toLocaleDateString('es-MX', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < r.calificacion
                            ? 'fill-[#b48a3e] text-[#b48a3e]'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-slate-800 leading-relaxed">{r.comentario}</p>

                {Array.isArray(r.etiquetas) && r.etiquetas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {r.etiquetas.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-mono"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Respuestas Anidadas */}
                {(r.respuestas || []).length > 0 && (
                  <div className="pl-4 border-l-2 border-slate-300 space-y-2 pt-1">
                    {r.respuestas.map((resp, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 border border-slate-200 rounded-sm p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">
                            {resp.usuario?.nombre} {resp.usuario?.apellidos}{' '}
                            {resp.usuario?.rol === 'bibliotecario' && (
                              <span className="ml-1 px-1.5 py-0.5 rounded-sm bg-[#1b2a4a] text-white text-[10px] uppercase tracking-wider">
                                Bibliotecario
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {new Date(resp.creado_en).toLocaleDateString('es-MX')}
                          </span>
                        </div>
                        <p className="text-slate-700">{resp.comentario}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Botón y formulario para responder */}
                {usuario && (
                  <div className="pt-2 border-t border-slate-200">
                    {resenaRespondiendoId === r._id ? (
                      <form
                        onSubmit={(e) => handleEnviarRespuesta(e, r._id)}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          required
                          maxLength={1000}
                          value={textoRespuesta}
                          onChange={(e) => setTextoRespuesta(e.target.value)}
                          placeholder="Escriba una observación o respuesta..."
                          className="flex-1 px-3 py-1.5 rounded-sm border border-slate-300 text-xs focus:outline-none focus:border-[#1b2a4a]"
                        />
                        <button
                          type="submit"
                          disabled={enviandoRespuesta}
                          className="px-3 py-1.5 rounded-sm bg-[#1b2a4a] text-white text-xs font-semibold cursor-pointer"
                        >
                          Enviar
                        </button>
                        <button
                          type="button"
                          onClick={() => setResenaRespondiendoId(null)}
                          className="px-2.5 py-1.5 rounded-sm border border-slate-300 text-xs text-slate-700"
                        >
                          Cancelar
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setResenaRespondiendoId(r._id);
                          setTextoRespuesta('');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1b2a4a] hover:underline cursor-pointer"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        Agregar respuesta
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
