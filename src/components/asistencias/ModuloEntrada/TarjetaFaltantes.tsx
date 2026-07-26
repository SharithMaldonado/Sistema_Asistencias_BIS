// src/components/asistencias/ModuloEntrada/TarjetaFaltantes.tsx

interface Props {
  persona: { id: string; nombre: string };
  fecha: string;
  nuevoCelular: string;
  nuevaReferencia: string;
  guardando: boolean;
  onCelularChange: (val: string) => void;
  onReferenciaChange: (val: string) => void;
  onOmitir: () => void;
  onGuardar: () => void;
}

export function TarjetaFaltantes({
  persona,
  fecha,
  nuevoCelular,
  nuevaReferencia,
  guardando,
  onCelularChange,
  onReferenciaChange,
  onOmitir,
  onGuardar
}: Props) {
  return (
    <div className="card-warning">
      {/* CABECERA */}
      <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
        <p className="text-xs font-bold text-amber-900 uppercase">
          ⚠️ Datos incompletos: {persona.nombre}
        </p>
        <span className="badge-amber">
          Fecha: {fecha}
        </span>
      </div>

      <p className="text-xs text-amber-800">
        No cuenta ni con celular ni referencia. Puedes agregarlos ahora o presionar <strong>Omitir</strong>.
      </p>

      {/* CAMPOS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
        <div>
          <label className="text-[11px] font-bold text-amber-900 block mb-1">📱 Celular (Opcional)</label>
          <input
            type="text"
            placeholder="Ej: 3001234567"
            value={nuevoCelular}
            onChange={(e) => onCelularChange(e.target.value)}
            className="filtro-input w-full !bg-white border-amber-200 focus:border-amber-400"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-amber-900 block mb-1">👤 Referencia (Opcional)</label>
          <input
            type="text"
            placeholder="EJ: MARÍA"
            value={nuevaReferencia}
            onChange={(e) => onReferenciaChange(e.target.value.toUpperCase())}
            className="filtro-input w-full !bg-white border-amber-200 focus:border-amber-400 uppercase"
          />
        </div>
      </div>

      {/* ACCIONES */}
      <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200/60">
        <button
          type="button"
          onClick={onOmitir}
          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
        >
          Omitir y Registrar
        </button>
        <button
          type="button"
          disabled={guardando}
          onClick={onGuardar}
          className="btn-primary"
        >
          {guardando ? 'Guardando...' : 'Guardar y Registrar'}
        </button>
      </div>
    </div>
  );
}