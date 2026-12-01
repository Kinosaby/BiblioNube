import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Star,
  BookOpen,
  CheckCircle2,
  XCircle,
  Filter
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import BookCoverPlaceholder from '../../components/BookCoverPlaceholder.jsx';

export default function CatalogPage() {
  const { usuario } = useAuth();
  const { notify } = useToast();
  const [libros, setLibros] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [termino, setTermino] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [paginacion, setPaginacion] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });

  const cargarCatalogo = useCallback(
    async (
      queryTexto = termino,
      catId = categoriaActiva,
      disp = soloDisponibles,
      pag = pagina
    ) => {
      setCargando(true);
      try {
        const res = await api.libros.listar({
          q: queryTexto,
          categoria_id: catId,
          disponible: disp ? 'true' : '',
          page: pag
        });
        setLibros(res.datos || []);
        if (res.paginacion) {
          setPaginacion(res.paginacion);
        } else {
          setPaginacion({
            total: (res.datos || []).length,
            page: 1,
            limit: 20,
            totalPages: 1
          });
        }
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        setCargando(false);
      }
    },
    [termino, categoriaActiva, soloDisponibles, pagina, notify]
  );

  useEffect(() => {
    api.categorias.listar().then((r) => setCategorias(r.datos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cargarCatalogo(termino, categoriaActiva, soloDisponibles, pagina);
  }, [categoriaActiva, soloDisponibles, pagina]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBuscarSubmit = async (e) => {
    e.preventDefault();
    if (pagina !== 1) {
      setPagina(1);
    } else {
      await cargarCatalogo(termino, categoriaActiva, soloDisponibles, 1);
    }
    if (usuario && termino.trim()) {
      api.actividad
        .registrar('busqueda', { termino: termino.trim() })
        .catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera Formal del Catálogo (OPAC) */}
      <div className="bg-white rounded-sm border border-slate-300 border-t-4 border-t-[#1b2a4a] p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
              Sistema de Consulta Bibliográfica · OPAC
            </p>
            <h1 className="font-serif-institucional text-2xl font-bold text-slate-900 mt-0.5">
              Catálogo General del Acervo
            </h1>
            <p className="text-slate-600 text-xs mt-1">
              Búsqueda por título, autor, casa editorial o número estándar internacional (ISBN).
            </p>
          </div>
          <div className="text-xs font-mono text-slate-600 bg-slate-100 px-3 py-1.5 rounded-sm border border-slate-300">
            Registros localizados: <strong>{paginacion.total ?? libros.length}</strong>
          </div>
        </div>

        <form onSubmit={handleBuscarSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={termino}
              onChange={(e) => setTermino(e.target.value)}
              placeholder="Ingrese título de la obra, apellido del autor, editorial o código ISBN..."
              className="w-full pl-10 pr-4 py-2 rounded-sm bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#1b2a4a]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Consultar Acervo
          </button>
        </form>

        {/* Barra de Filtros Documentales */}
        <div className="pt-2 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 mr-1 shrink-0">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              Materia:
            </span>
            <button
              type="button"
              onClick={() => {
                setCategoriaActiva('');
                setPagina(1);
              }}
              className={`px-3 py-1 rounded-sm text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                categoriaActiva === ''
                  ? 'bg-[#1b2a4a] border-[#1b2a4a] text-white font-semibold'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Todas las áreas
            </button>
            {categorias.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCategoriaActiva(String(c.id));
                  setPagina(1);
                }}
                className={`px-3 py-1 rounded-sm text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  String(categoriaActiva) === String(c.id)
                    ? 'bg-[#1b2a4a] border-[#1b2a4a] text-white font-semibold'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {c.nombre}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer shrink-0 bg-slate-50 px-3 py-1.5 rounded-sm border border-slate-300">
            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(e) => {
                setSoloDisponibles(e.target.checked);
                setPagina(1);
              }}
              className="w-3.5 h-3.5 rounded-xs text-[#1b2a4a]"
            />
            Mostrar únicamente obras con ejemplares disponibles
          </label>
        </div>
      </div>

      {/* Listado de Fichas Bibliográficas */}
      {cargando ? (
        <div className="py-20 text-center text-sm text-slate-600 bg-white border border-slate-300 rounded-sm">
          Consultando catálogo bibliográfico...
        </div>
      ) : libros.length === 0 ? (
        <div className="bg-white rounded-sm border border-slate-300 p-14 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="font-serif-institucional text-base font-bold text-slate-800">
            Sin coincidencias en el catálogo
          </h3>
          <p className="text-xs text-slate-600">
            Modifique los términos de consulta o seleccione &ldquo;Todas las áreas&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {libros.map((libro) => {
            const disponible = libro.ejemplares_disponibles > 0;
            return (
              <Link
                key={libro.id}
                to={`/catalogo/${libro.id}`}
                className="group bg-white rounded-sm border border-slate-300 hover:border-[#1b2a4a] p-4 shadow-2xs transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <BookCoverPlaceholder libro={libro} className="h-52" />

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-700 text-[10px] font-semibold uppercase tracking-wider truncate">
                      {libro.categoria_nombre}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-slate-700 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#b48a3e] text-[#b48a3e]" />
                      {libro.calificacion_promedio > 0 ? libro.calificacion_promedio : 'S/C'}
                      <span className="text-[11px] text-slate-500 font-normal">
                        ({libro.total_resenas})
                      </span>
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif-institucional font-bold text-slate-900 text-sm group-hover:text-[#1b2a4a] transition-colors line-clamp-2 leading-snug">
                      {libro.titulo}
                    </h3>
                    <p className="text-xs text-slate-700 mt-1 line-clamp-1">
                      {(libro.autores || []).map((a) => a.nombre).join('; ')}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                      {libro.editorial || 'Ed. Institucional'} · {libro.anio_publicacion || 'S/A'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  {disponible ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      {libro.ejemplares_disponibles} de {libro.total_ejemplares} disp.
                    </span>
                  ) : libro.total_ejemplares === 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <XCircle className="w-3.5 h-3.5" />
                      Sin ejemplares
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-800">
                      <XCircle className="w-3.5 h-3.5" />
                      En préstamo ({libro.ejemplares_prestados || libro.total_ejemplares})
                    </span>
                  )}
                  <span className="text-xs font-semibold text-[#1b2a4a] group-hover:underline">
                    Ficha →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {paginacion.totalPages > 1 && (
        <div className="bg-white rounded-sm border border-slate-300 px-4 py-3 flex items-center justify-between text-xs shadow-2xs">
          <span className="text-slate-600 font-mono">
            Página <strong>{paginacion.page}</strong> de <strong>{paginacion.totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={paginacion.page <= 1}
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-sm border border-slate-300 bg-white text-slate-700 font-semibold disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={paginacion.page >= paginacion.totalPages}
              onClick={() => setPagina((p) => Math.min(paginacion.totalPages, p + 1))}
              className="px-3 py-1.5 rounded-sm border border-slate-300 bg-white text-slate-700 font-semibold disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
