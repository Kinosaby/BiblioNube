import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Layers,
  CheckCircle2,
  Clock,
  AlertOctagon,
  Users,
  ArrowRight,
  Calendar,
  TrendingUp
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function DashboardPage() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    async function cargar() {
      try {
        const res = await api.estadisticas.obtener();
        setDatos(res.datos);
      } catch (err) {
        notify(err.message, 'error', 'Error al cargar el tablero');
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [notify]);

  if (cargando) {
    return (
      <div className="py-20 bg-white border border-slate-300 rounded-sm flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-[#1b2a4a] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-slate-600 font-medium">
          Consolidando indicadores operativos (PostgreSQL + MongoDB)...
        </p>
      </div>
    );
  }

  const r = datos?.resumen || {};

  const tarjetas = [
    {
      label: 'Títulos Catalogados',
      valor: r.total_libros ?? 0,
      sub: 'Obras en acervo',
      icon: BookOpen,
      borde: 'border-t-[#1b2a4a]'
    },
    {
      label: 'Total Ejemplares',
      valor: r.total_ejemplares ?? 0,
      sub: 'Volúmenes físicos',
      icon: Layers,
      borde: 'border-t-slate-600'
    },
    {
      label: 'Disponibles en Sala',
      valor: r.ejemplares_disponibles ?? 0,
      sub: 'Para préstamo inmediato',
      icon: CheckCircle2,
      borde: 'border-t-emerald-700'
    },
    {
      label: 'Ejemplares Prestados',
      valor: r.ejemplares_prestados ?? 0,
      sub: 'En circulación externa',
      icon: Clock,
      borde: 'border-t-[#1b2a4a]'
    },
    {
      label: 'Préstamos Vigentes',
      valor: r.prestamos_activos ?? 0,
      sub: 'Transacciones activas',
      icon: TrendingUp,
      borde: 'border-t-slate-700'
    },
    {
      label: 'Préstamos Vencidos',
      valor: r.prestamos_vencidos ?? 0,
      sub: 'Con plazo excedido',
      icon: AlertOctagon,
      borde: 'border-t-red-800'
    },
    {
      label: 'Padrón de Alumnos',
      valor: r.total_alumnos ?? 0,
      sub: `${r.total_bibliotecarios ?? 0} bibliotecarios`,
      icon: Users,
      borde: 'border-t-[#b48a3e]'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Encabezado Formal */}
      <div className="bg-white border border-slate-300 border-t-4 border-t-[#1b2a4a] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
            Dirección de Bibliotecas · Resumen Ejecutivo
          </p>
          <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Tablero General de Control Operativo
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Indicadores de inventario relacional (PostgreSQL) y actividad documental (MongoDB).
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/libros"
            className="px-3.5 py-2 rounded-sm border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            + Alta de Obra
          </Link>
          <Link
            to="/admin/prestamos"
            className="px-3.5 py-2 rounded-sm bg-[#1b2a4a] hover:bg-[#111c33] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            + Registrar Préstamo
          </Link>
        </div>
      </div>

      {/* Aviso Oficial de Vencimientos */}
      {datos?.alertas_vencidos?.length > 0 && (
        <div className="p-4 rounded-sm bg-red-50 border border-red-300 border-l-4 border-l-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-5 h-5 text-red-800 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-red-950">
                Aviso de Control: Se registran {datos.alertas_vencidos.length} préstamo(s) con plazo
                de devolución vencido
              </h3>
              <p className="text-xs text-red-900 mt-0.5">
                Determinados automáticamente mediante evaluación de <code>fecha_limite</code> frente
                a la fecha actual del servidor.
              </p>
            </div>
          </div>
          <Link
            to="/admin/vencidos"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-red-800 hover:bg-red-900 text-white text-xs font-semibold uppercase tracking-wider shrink-0 self-start sm:self-center transition-colors"
          >
            Ver relación de vencidos
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 7 Tarjetas de Indicadores Sobrias */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
        {tarjetas.map((t) => {
          const Icon = t.icon;
          return (
            <div
              key={t.label}
              className={`bg-white rounded-sm border border-slate-300 border-t-3 ${t.borde} p-4 shadow-2xs flex flex-col justify-between gap-2.5`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 leading-tight">
                  {t.label}
                </span>
                <Icon className="w-4 h-4 text-slate-500 shrink-0" />
              </div>
              <div>
                <p className="text-2xl font-mono font-bold text-slate-900">{t.valor}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{t.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Gráficas Institucionales */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* 1. Préstamos por Mes */}
        <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
            <h3 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900">
              Movimiento Mensual de Préstamos
            </h3>
            <p className="text-[11px] text-slate-500">Registros transaccionales (PostgreSQL)</p>
          </div>
          <div className="p-4 h-64">
            {(datos?.prestamos_por_mes || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                Aún no hay movimientos de préstamo registrados.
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
                    fill="#2e5a44"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 2. Libros Más Consultados */}
        <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
            <h3 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900">
              Obras con Mayor Consulta
            </h3>
            <p className="text-[11px] text-slate-500">Bitácora de visitas (MongoDB + PG)</p>
          </div>
          <div className="p-4 h-64">
            {(datos?.libros_mas_consultados || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                Aún no existen consultas registradas en el catálogo.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={datos.libros_mas_consultados}
                  margin={{ left: 10, right: 15 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="titulo_corto"
                    width={120}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip />
                  <Bar dataKey="visitas" name="Consultas" fill="#334155" radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 3. Categorías Más Populares */}
        <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
            <h3 className="font-serif-institucional font-bold text-xs uppercase tracking-wider text-slate-900">
              Demanda por Clasificación
            </h3>
            <p className="text-[11px] text-slate-500">Préstamos y consultas por área temática</p>
          </div>
          <div className="p-4 h-64">
            {(datos?.categorias_mas_populares || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                Sin demanda registrada por clasificación temática.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={datos.categorias_mas_populares}
                  margin={{ left: 10, right: 15 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="nombre_corto"
                    width={120}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip />
                  <Bar dataKey="prestamos" name="Préstamos" fill="#1b2a4a" stackId="a" />
                  <Bar dataKey="visitas" name="Consultas" fill="#b48a3e" stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Tablas Operativas */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Tabla de Préstamos Recientes */}
        <div className="lg:col-span-7 bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-300 flex items-center justify-between">
            <div>
              <h3 className="font-serif-institucional font-bold text-sm text-slate-900">
                Últimas Operaciones de Circulación
              </h3>
              <p className="text-[11px] text-slate-500">Movimientos recientes en el acervo</p>
            </div>
            <Link
              to="/admin/prestamos"
              className="text-xs font-semibold text-[#1b2a4a] hover:underline"
            >
              Ver registro completo →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider border-b border-slate-300">
                  <th className="py-2.5 px-4 font-semibold">Solicitante</th>
                  <th className="py-2.5 px-4 font-semibold">Obra / Ejemplar</th>
                  <th className="py-2.5 px-4 font-semibold">Vencimiento</th>
                  <th className="py-2.5 px-4 font-semibold">Situación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(datos?.prestamos_recientes || []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-xs text-slate-500">
                      No existen operaciones de circulación registradas todavía.
                    </td>
                  </tr>
                ) : (
                  datos.prestamos_recientes.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4">
                      <p className="font-semibold text-slate-900">
                        {p.usuario?.nombre} {p.usuario?.apellidos}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {p.usuario?.matricula}
                      </p>
                    </td>
                    <td className="py-2.5 px-4">
                      <p className="font-medium text-slate-900 line-clamp-1">{p.libro?.titulo}</p>
                      <span className="font-mono text-[11px] text-slate-600">
                        {p.ejemplar?.codigo_inventario}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-700">{p.fecha_limite}</td>
                    <td className="py-2.5 px-4">
                      {p.vencido ? (
                        <span className="inline-block px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase bg-red-50 border border-red-300 text-red-900">
                          Vencido ({p.dias_retraso}d)
                        </span>
                      ) : p.estado === 'activo' ? (
                        <span className="inline-block px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-slate-100 border border-slate-300 text-slate-800">
                          Vigente
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-emerald-50 border border-emerald-300 text-emerald-900">
                          Devuelto
                        </span>
                      )}
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Préstamos Próximos a Vencer */}
        <div className="lg:col-span-5 bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-300">
            <h3 className="font-serif-institucional font-bold text-sm text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#b48a3e]" />
              Vencimientos Próximos
            </h3>
            <p className="text-[11px] text-slate-500">
              Préstamos vigentes ordenados por fecha límite de entrega
            </p>
          </div>

          <div className="p-4 space-y-2.5">
            {(datos?.prestamos_proximos_vencer || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No existen préstamos pendientes por vencer.
              </p>
            ) : (
              datos.prestamos_proximos_vencer.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-sm border border-slate-300 bg-slate-50 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{p.libro?.titulo}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {p.usuario?.nombre} {p.usuario?.apellidos} ·{' '}
                      <span className="font-mono text-slate-800 font-semibold">
                        {p.ejemplar?.codigo_inventario}
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase border ${
                        p.dias_restantes <= 3
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-white border-slate-300 text-slate-800'
                      }`}
                    >
                      Restan {p.dias_restantes}d
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      Límite: {p.fecha_limite}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
