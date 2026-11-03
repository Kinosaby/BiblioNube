import React, { useEffect, useState, useCallback } from 'react';
import { AlertOctagon, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';

export default function OverdueLoansPage() {
  const { notify } = useToast();
  const [vencidos, setVencidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [prestamoADevolver, setPrestamoADevolver] = useState(null);
  const [devolviendo, setDevolviendo] = useState(false);

  const cargarVencidos = useCallback(async () => {
    setCargando(true);
    try {
      const res = await api.prestamos.listarVencidos();
      setVencidos(res.datos || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [notify]);

  useEffect(() => {
    cargarVencidos();
  }, [cargarVencidos]);

  const handleConfirmarDevolucion = async () => {
    if (!prestamoADevolver) return;
    setDevolviendo(true);
    try {
      await api.prestamos.registrarDevolucion(prestamoADevolver.id);
      notify('Devolución de préstamo vencido registrada.', 'success');
      setPrestamoADevolver(null);
      cargarVencidos();
    } catch (err) {
      notify(err.message, 'error');
      setPrestamoADevolver(null);
    } finally {
      setDevolviendo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-300 border-t-4 border-t-red-800 rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-red-800">
            Control de Circulación · Cartera Vencida
          </p>
          <h1 className="font-serif-institucional text-xl sm:text-2xl font-bold text-slate-900 mt-0.5 flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-red-800" />
            Relación de Préstamos con Plazo Vencido
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Cálculo dinámico en consulta cuando{' '}
            <code className="text-slate-900 font-mono text-[11px] bg-slate-100 border border-slate-300 px-1 py-0.5 rounded-xs">
              fecha_limite &lt; CURRENT_DATE
            </code>{' '}
            y{' '}
            <code className="text-slate-900 font-mono text-[11px] bg-slate-100 border border-slate-300 px-1 py-0.5 rounded-xs">
              fecha_devolucion IS NULL
            </code>
            .
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-sm bg-red-50 border border-red-300 text-red-950 text-xs font-mono font-bold">
          Registros en mora: {vencidos.length}
        </div>
      </div>

      <div className="bg-white rounded-sm border border-slate-300 overflow-hidden shadow-2xs">
        {cargando ? (
          <div className="py-16 text-center text-sm text-slate-600">
            Consultando préstamos vencidos...
          </div>
        ) : vencidos.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
            <p className="text-sm font-bold text-slate-800">
              Sin préstamos vencidos registrados
            </p>
            <p className="text-xs text-slate-500">
              La totalidad de los ejemplares en circulación se encuentra dentro del plazo
              reglamentario.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-800 uppercase tracking-wider border-b border-slate-300">
                  <th className="py-3 px-4 font-semibold">Usuario / Solicitante</th>
                  <th className="py-3 px-4 font-semibold">Título de la Obra</th>
                  <th className="py-3 px-4 font-semibold">Código de Inventario</th>
                  <th className="py-3 px-4 font-semibold">Fecha Salida</th>
                  <th className="py-3 px-4 font-semibold">Fecha Vencimiento</th>
                  <th className="py-3 px-4 font-semibold text-center">Mora Acumulada</th>
                  <th className="py-3 px-4 font-semibold text-right">Operación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {vencidos.map((p) => (
                  <tr key={p.id} className="hover:bg-red-50/20">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">
                        {p.usuario?.nombre} {p.usuario?.apellidos}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {p.usuario?.matricula} · {p.usuario?.correo}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-serif-institucional font-bold text-slate-900 max-w-xs">
                      {p.libro?.titulo}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-sm bg-slate-100 border border-slate-300 font-mono font-bold text-slate-900">
                        {p.ejemplar?.codigo_inventario}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{p.fecha_prestamo}</td>
                    <td className="py-3 px-4 font-mono font-bold text-red-800">
                      {p.fecha_limite}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-red-800 text-white font-mono font-bold text-xs">
                        <Clock className="w-3 h-3" />
                        {p.dias_retraso} día(s)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setPrestamoADevolver(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#2e5a44] hover:bg-[#204231] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Recibir Devolución
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        abierto={Boolean(prestamoADevolver)}
        titulo="Recepción de préstamo vencido"
        mensaje={`¿Confirma la recepción del ejemplar ${prestamoADevolver?.ejemplar?.codigo_inventario} con ${prestamoADevolver?.dias_retraso} día(s) de retraso?`}
        textoConfirmar="Confirmar recepción"
        variante="primary"
        cargando={devolviendo}
        onConfirmar={handleConfirmarDevolucion}
        onCancelar={() => setPrestamoADevolver(null)}
      />
    </div>
  );
}
