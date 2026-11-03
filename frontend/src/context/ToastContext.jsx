import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (mensaje, tipo = 'success', titulo = '') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, mensaje, tipo, titulo }]);
      setTimeout(() => {
        removeToast(id);
      }, 4500);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none">
        {toasts.map((t) => {
          const estilos = {
            success: 'bg-white border-slate-300 border-l-emerald-700 text-slate-900',
            error: 'bg-white border-slate-300 border-l-red-800 text-slate-900',
            warning: 'bg-white border-slate-300 border-l-amber-700 text-slate-900',
            info: 'bg-white border-slate-300 border-l-[#1b2a4a] text-slate-900'
          };
          const iconos = {
            success: <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />,
            error: <AlertCircle className="w-4 h-4 text-red-800 shrink-0 mt-0.5" />,
            warning: <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />,
            info: <Info className="w-4 h-4 text-[#1b2a4a] shrink-0 mt-0.5" />
          };

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-sm border border-l-4 shadow-md transition-all duration-200 ${
                estilos[t.tipo] || estilos.info
              }`}
            >
              {iconos[t.tipo] || iconos.info}
              <div className="flex-1 text-xs">
                {t.titulo && <p className="font-bold text-slate-900 mb-0.5 uppercase tracking-wide">{t.titulo}</p>}
                <p className="leading-relaxed text-slate-700">{t.mensaje}</p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}
