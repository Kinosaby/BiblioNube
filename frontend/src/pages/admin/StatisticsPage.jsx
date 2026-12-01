import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Search, Eye, BookOpen, TrendingUp, Activity, Database } from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function StatisticsPage() {
  const { notify } = useToast();
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargar() {
      try {
        const res = await api.estadisticas.obtener();
        setDatos(res.datos);
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [notify]);

  if (cargando) {
    return (
      <div className="py-20 text-center text-sm text-slate-600 bg-white border border-slate-300 rounded-sm">
        Consolidando informes estadísticos desde PostgreSQL y MongoDB Atlas...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 border-t-4 border-t-[#1b2a4a] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
            Dirección de Bibliotecas · Evaluación e Informes
          </p>
          <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Informes Estadísticos y Bitácora de Actividad
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Consolidación de transacciones relacionales de préstamo (PostgreSQL) con eventos
            documentales de búsqueda y consulta (MongoDB Atlas).
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-800 text-xs font-mono font-semibold shrink-0">
          <Database className="w-3.5 h-3.5 text-[#1b2a4a]" />
          PostgreSQL + MongoDB
        </div>
      </div>

      {/* Gráficas Fila 1: Más buscados y Más consultados (MongoDB) */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#1b2a4a]" />
              1. Términos de Búsqueda Frecuentes
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Fuente: MongoDB Atlas · Colección <code>actividad</code> (evento: busqueda)
            </p>
          </div>
          <div className="p-5 h-64">
            {(datos?.libros_mas_buscados || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                Aún no se han registrado búsquedas en el catálogo.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={datos.libros_mas_buscados}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                  <XAxis dataKey="termino" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="busquedas" name="Búsquedas" fill="#1b2a4a" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-[#2e5a44]" />
              2. Obras con Mayor Consulta de Ficha
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Fuente Híbrida: MongoDB <code>actividad</code> (visita) + PostgreSQL{' '}
              <code>libros</code>
            </p>
          </div>
          <div className="p-5 h-64">
            {(datos?.libros_mas_consultados || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                Aún no existen visitas registradas a fichas de libros.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={datos.libros_mas_consultados}
                  margin={{ left: 10, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="titulo_corto" width={135} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="visitas" name="Consultas" fill="#2e5a44" radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Gráficas Fila 2: Más prestados y Préstamos por Mes */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-slate-700" />
              3. Obras con Mayor Índice de Préstamo
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Fuente: PostgreSQL · Tablas <code>prestamos</code>, <code>ejemplares</code> y{' '}
              <code>libros</code>
            </p>
          </div>
          <div className="p-5 h-64">
            {(datos?.libros_mas_prestados || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                Aún no existen préstamos registrados para generar el ranking.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={datos.libros_mas_prestados}
                  margin={{ left: 10, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="titulo_corto" width={135} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar
                    dataKey="total_prestamos"
                    name="Préstamos"
                    fill="#334155"
                    radius={[0, 2, 2, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-[#b48a3e]" />
              4. Histórico Mensual de Circulación
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Comparativa de préstamos y devoluciones en PostgreSQL
            </p>
          </div>
          <div className="p-5 h-64">
            {(datos?.prestamos_por_mes || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                Sin histórico mensual de circulación hasta el momento.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={datos.prestamos_por_mes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                  <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="prestamos"
                    name="Préstamos"
                    fill="#1b2a4a"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="devueltos"
                    name="Devoluciones"
                    fill="#b48a3e"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Actividad de Usuarios y Bitácora de Eventos MongoDB */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-300">
            <h3 className="font-serif-institucional font-bold text-sm text-slate-900">
              5. Índice de Actividad por Usuario (Híbrido PG + MongoDB)
            </h3>
            <p className="text-[11px] text-slate-500">
              Búsquedas, consultas y reseñas registradas por alumno
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase border-b border-slate-300">
                  <th className="py-2.5 px-4 font-semibold">Alumno</th>
                  <th className="py-2.5 px-4 text-center font-semibold">Búsquedas</th>
                  <th className="py-2.5 px-4 text-center font-semibold">Consultas</th>
                  <th className="py-2.5 px-4 text-center font-semibold">Reseñas</th>
                  <th className="py-2.5 px-4 text-center font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(datos?.actividad_usuarios || []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-xs text-slate-500">
                      No hay actividad de usuarios registrada todavía.
                    </td>
                  </tr>
                ) : (
                  datos.actividad_usuarios.map((u) => (
                    <tr key={u.usuario_id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4">
                        <p className="font-bold text-slate-900">{u.nombre}</p>
                        <p className="text-[11px] text-slate-500 font-mono">{u.matricula}</p>
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono font-semibold text-slate-700">
                        {u.busquedas}
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono font-semibold text-slate-700">
                        {u.visitas}
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono font-semibold text-slate-700">
                        {u.resenas}
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono font-bold text-slate-900">
                        {u.total_interacciones}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-300">
            <h3 className="font-serif-institucional font-bold text-sm text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#1b2a4a]" />
              Bitácora de Eventos Documentales (MongoDB: actividad)
            </h3>
            <p className="text-[11px] text-slate-500">
              Registro cronológico de búsquedas y consultas en el OPAC
            </p>
          </div>
          <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
            {(datos?.eventos_recientes || []).length === 0 ? (
              <div className="py-8 px-4 text-center text-xs text-slate-500">
                No existen eventos documentales registrados todavía.
              </div>
            ) : (
              datos.eventos_recientes.map((ev) => (
                <div key={ev._id} className="px-5 py-3 flex items-center justify-between text-xs">
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-sm font-mono font-bold uppercase text-[10px] mr-2 border ${
                        ev.tipo === 'busqueda'
                          ? 'bg-slate-100 border-slate-300 text-slate-800'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      }`}
                    >
                      {ev.tipo}
                    </span>
                    <span className="font-semibold text-slate-900">{ev.usuario_nombre}</span>
                    <p className="text-slate-600 mt-0.5">
                      {ev.tipo === 'busqueda' ? (
                        <>
                          Término consultado: <strong>&ldquo;{ev.detalle?.termino}&rdquo;</strong>
                        </>
                      ) : (
                        <>
                          Ficha consultada:{' '}
                          <strong>{ev.libro_titulo || `Obra #${ev.detalle?.libro_id}`}</strong>
                        </>
                      )}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono shrink-0">
                    {new Date(ev.creado_en).toLocaleDateString('es-MX')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
