import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle2, AlertOctagon } from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function MyLoansPage() {
  const { usuario } = useAuth();
  const { notify } = useToast();
  const [prestamos, setPrestamos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargar() {
      if (!usuario) return;
      try {
        const res = await api.usuarios.listarPrestamos(usuario.id);
        setPrestamos(res.datos || []);
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [usuario, notify]);

  const activos = prestamos.filter((p) => p.estado === 'activo');
  const devueltos = prestamos.filter((p) => p.estado === 'devuelto');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-sm border border-slate-300 border-t-4 border-t-[#1b2a4a] p-6 shadow-xs">
        <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
          Servicios al Usuario · Circulación
        </p>
        <h1 className="font-serif-institucional text-2xl font-bold text-slate-900 mt-0.5">
          Estado de Préstamos y Devoluciones
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Relación de ejemplares actualmente en su poder, fechas de vencimiento e historial de
          entregas.
        </p>
      </div>

      {cargando ? (
        <div className="py-16 text-center text-sm text-slate-600 bg-white border border-slate-300 rounded-sm">
          Consultando registros de préstamos en PostgreSQL...
        </div>
      ) : (
        <>
          {/* Préstamos Activos */}
          <div className="space-y-3">
            <h2 className="font-serif-institucional font-bold text-base text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1b2a4a]" />
              Préstamos Vigentes ({activos.length})
            </h2>

            {activos.length === 0 ? (
              <div className="bg-white rounded-sm border border-slate-300 p-8 text-center text-xs text-slate-600">
                No registra préstamos activos en este momento.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {activos.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-sm border p-5 bg-white shadow-2xs flex flex-col justify-between gap-4 ${
                      p.vencido
                        ? 'border-red-400 border-l-4 border-l-red-800'
                        : 'border-slate-300 border-l-4 border-l-[#1b2a4a]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-800">
                          Inventario: {p.ejemplar?.codigo_inventario}
                        </span>
                        {p.vencido ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-red-50 border border-red-300 text-red-900 text-xs font-bold uppercase">
                            <AlertOctagon className="w-3.5 h-3.5" />
                            Vencido ({p.dias_retraso}d de retraso)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold">
                            En plazo ({p.dias_restantes}d restantes)
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/catalogo/${p.libro?.id}`}
                        className="font-serif-institucional font-bold text-base text-slate-900 hover:text-[#1b2a4a] hover:underline block"
                      >
                        {p.libro?.titulo}
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200 text-xs">
                      <div>
                        <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                          Fecha de Salida
                        </span>
                        <strong className="font-mono text-slate-800">{p.fecha_prestamo}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 uppercase text-[10px] font-semibold block">
                          Fecha Límite de Entrega
                        </span>
                        <strong
                          className={`font-mono ${
                            p.vencido ? 'text-red-800' : 'text-slate-900'
                          }`}
                        >
                          {p.fecha_limite}
                        </strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Historial de Préstamos Devueltos */}
          <div className="space-y-3">
            <h2 className="font-serif-institucional font-bold text-base text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              Historial de Ejemplares Devueltos ({devueltos.length})
            </h2>

            {devueltos.length === 0 ? (
              <div className="bg-white rounded-sm border border-slate-300 p-8 text-center text-xs text-slate-600">
                No existen préstamos concluidos en su historial.
              </div>
            ) : (
              <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-xs">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 uppercase border-b border-slate-300">
                      <th className="py-3 px-4 font-semibold">Título de la Obra</th>
                      <th className="py-3 px-4 font-semibold">Código de Inventario</th>
                      <th className="py-3 px-4 font-semibold">Fecha Préstamo</th>
                      <th className="py-3 px-4 font-semibold">Fecha Devolución</th>
                      <th className="py-3 px-4 font-semibold">Situación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {devueltos.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          <Link to={`/catalogo/${p.libro?.id}`} className="hover:underline">
                            {p.libro?.titulo}
                          </Link>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700">
                          {p.ejemplar?.codigo_inventario}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{p.fecha_prestamo}</td>
                        <td className="py-3 px-4 font-mono text-emerald-800 font-semibold">
                          {p.fecha_devolucion}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold uppercase text-[10px]">
                            Devuelto
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
