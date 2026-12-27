// src/components/asistencias/ModuloEntrada/ItemResultadoPersona.tsx

import { Persona } from '../../../types/persona';
import { estadoConfirmacionCelular } from '../../../utils/confirmacionCelular';

interface PersonaItemProps {
  persona: Persona;
  estaSeleccionandoFecha: boolean;
  fechaPersonalizada: string;
  onToggleFecha: () => void;
  onFechaChange: (val: string) => void;
  onSolicitar: (persona: Persona, fecha?: string) => void;
}

export function ItemResultadoPersona({
  persona,
  estaSeleccionandoFecha,
  fechaPersonalizada,
  onToggleFecha,
  onFechaChange,
  onSolicitar
}: PersonaItemProps) {
  const estadoCel = estadoConfirmacionCelular(persona.celular_confirmado_en ?? null);

  return (
    <div className="flex flex-col p-3 hover:bg-slate-50 rounded-xl transition border border-transparent hover:border-slate-100">
      <div className="flex items-center justify-between gap-3">
        {/* INFO PERSONA */}
        <div className="min-w-0 flex-1">
          <p className="font-bold text-slate-700 uppercase text-xs truncate">{persona.nombre}</p>
          <p className="text-[11px] text-slate-400">
            {persona.celular || 'Sin celular'} {persona.referencia_invitado ? `• Ref: ${persona.referencia_invitado}` : ''}
          </p>
          {estadoCel.requiereConfirmacion && (
            <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              {estadoCel.etiqueta}
            </span>
          )}
        </div>

        {/* ACCIONES */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleFecha}
            className="btn-secondary-sm"
          >
            {estaSeleccionandoFecha ? (
              <>
                <span className="text-sm leading-none">✕</span>
                <span className="hidden sm:inline text-[11px]">Cancelar</span>
              </>
            ) : (
              <>
                <span>📅</span>
                <span>Día</span>
              </>
            )}
          </button>

          <button
            onClick={() => onSolicitar(persona)}
            className="btn-emerald"
          >
            <span className="sm:hidden">✓ Hoy</span>
            <span className="hidden sm:inline">✓ Registrar hoy</span>
          </button>
        </div>
      </div>

      {/* SELECTOR DESPLEGABLE DE FECHA */}
      {estaSeleccionandoFecha && (
        <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center gap-2 animate-fade-in">
          <input
            type="date"
            value={fechaPersonalizada}
            onChange={(e) => onFechaChange(e.target.value)}
            className="filtro-input flex-1 !py-1.5"
          />
          <button
            disabled={!fechaPersonalizada}
            onClick={() => onSolicitar(persona, fechaPersonalizada)}
            className="btn-primary"
          >
            Guardar
          </button>
        </div>
      )}
    </div>
  );
}