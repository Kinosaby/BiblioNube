import React from 'react';

const ENCUADERNACIONES = [
  { fondo: 'bg-[#1b2a4a]', lomo: 'bg-[#111c33]', marco: 'border-[#c5a059]/35', acento: 'text-[#e2c785]' },
  { fondo: 'bg-[#4a1c24]', lomo: 'bg-[#331117]', marco: 'border-[#d4af37]/30', acento: 'text-[#e5c97b]' },
  { fondo: 'bg-[#1e3a2f]', lomo: 'bg-[#13261e]', marco: 'border-[#c5a059]/30', acento: 'text-[#d8c38a]' },
  { fondo: 'bg-[#2c3540]', lomo: 'bg-[#1b222a]', marco: 'border-slate-400/30', acento: 'text-slate-300' },
  { fondo: 'bg-[#3d2b1f]', lomo: 'bg-[#281b13]', marco: 'border-[#c5a059]/30', acento: 'text-[#DFC48C]' },
  { fondo: 'bg-[#233142]', lomo: 'bg-[#16202b]', marco: 'border-slate-300/30', acento: 'text-slate-200' }
];

export default function BookCoverPlaceholder({ libro, className = 'h-56' }) {
  const idx = (Number(libro?.categoria_id || libro?.id || 1) - 1) % ENCUADERNACIONES.length;
  const estilo = ENCUADERNACIONES[idx >= 0 ? idx : 0];
  const autoresTexto = Array.isArray(libro?.autores)
    ? libro.autores.map((a) => a.nombre).join(', ')
    : 'Autor institucional';

  const signatura = `CLASIF. ${String(libro?.categoria_id || 1).padStart(2, '0')}.${String(
    libro?.id || 1
  ).padStart(3, '0')}`;

  return (
    <div
      className={`relative overflow-hidden rounded-sm ${estilo.fondo} border border-slate-800 text-white flex select-none shadow-xs ${className}`}
    >
      {/* Lomo de encuadernación */}
      <div className={`w-4 shrink-0 ${estilo.lomo} border-r border-black/40 flex flex-col justify-between py-3`} />

      {/* Cubierta interior con marco editorial clásico */}
      <div className="flex-1 p-3.5 flex flex-col justify-between">
        <div className={`h-full border ${estilo.marco} p-3 flex flex-col justify-between`}>
          <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-1.5">
            <span className={`text-[10px] uppercase tracking-widest font-semibold truncate ${estilo.acento}`}>
              {libro?.categoria_nombre || 'Acervo General'}
            </span>
            {libro?.anio_publicacion && (
              <span className="text-[10px] font-mono text-white/75 shrink-0">
                {libro.anio_publicacion}
              </span>
            )}
          </div>

          <div className="my-auto py-2">
            <h4 className="font-serif-institucional font-bold text-sm leading-snug text-white line-clamp-3">
              {libro?.titulo || 'Título bibliográfico'}
            </h4>
            <p className="text-[11px] text-white/80 mt-1.5 italic line-clamp-1">
              {autoresTexto}
            </p>
          </div>

          {/* Tejuelo / Etiqueta topográfica de biblioteca */}
          <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2">
            <span className="bg-[#f8f6f0] text-slate-900 px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold tracking-tight border border-slate-400">
              {signatura}
            </span>
            {libro?.isbn && (
              <span className="text-[10px] font-mono text-white/70 shrink-0">
                ISBN ···{String(libro.isbn).slice(-4)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
