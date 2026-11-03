import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  abierto,
  titulo = 'Confirmación de operación',
  mensaje = '¿Está seguro de que desea continuar con esta acción?',
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  variante = 'danger',
  cargando = false,
  onConfirmar,
  onCancelar
}) {
  if (!abierto) return null;

  const btnEstilos =
    variante === 'danger'
      ? 'bg-red-800 hover:bg-red-900 text-white border border-red-900'
      : 'bg-[#1b2a4a] hover:bg-[#111c33] text-white border border-[#1b2a4a]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-md border border-slate-300 shadow-lg max-w-md w-full overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-100 border-b border-slate-300">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className={`w-4 h-4 ${variante === 'danger' ? 'text-red-800' : 'text-[#1b2a4a]'}`}
            />
            <h3 className="font-serif-institucional font-bold text-slate-900 text-sm">
              {titulo}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancelar}
            className="text-slate-500 hover:text-slate-800 p-1 rounded-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 text-sm text-slate-700 leading-relaxed">{mensaje}</div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={cargando}
            onClick={onCancelar}
            className="px-4 py-1.5 rounded-sm border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            disabled={cargando}
            onClick={onConfirmar}
            className={`px-4 py-1.5 rounded-sm text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer ${btnEstilos}`}
          >
            {cargando ? 'Procesando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
