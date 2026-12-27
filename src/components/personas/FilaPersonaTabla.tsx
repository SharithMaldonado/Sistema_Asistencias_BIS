// src/components/personas/FilaPersonaTabla.tsx

import { Persona } from '../../types/persona';
import { calcularAsistenciasMes, calcularAsistenciasAnio, obtenerUltimaAsistencia, esActivo } from '../../utils/asistenciaUtils';
import { estadoConfirmacionCelular } from '../../utils/confirmacionCelular';
interface Props {
  persona: Persona;
  columnasVisibles: Record<string, boolean>;
  onSeleccionar: (p: Persona) => void;
}

export function FilaPersonaTabla({ persona, columnasVisibles, onSeleccionar }: Props) {
  const asistenciasMes = calcularAsistenciasMes(persona.asistencias);
  const asistenciasAnio = calcularAsistenciasAnio(persona.asistencias);
  const ultimaAsisLabel = obtenerUltimaAsistencia(persona.asistencias);
  const activo = esActivo(persona.asistencias);
  const esVisita = persona.tipo_referencia === 'visita' || persona.referencia_invitado?.toLowerCase().startsWith('vis.');
  const estadoCel = estadoConfirmacionCelular(persona.celular_confirmado_en);
  
  return (
    <tr className="table-row-interactive">
      {/* Nombre */}
      <td className="table-cell-body uppercase text-slate-800 font-bold whitespace-nowrap">
        <span onClick={() => onSeleccionar(persona)} className="table-cell-link">
          {persona.nombre}
        </span>
      </td>

      {/* Estado (Bautizado / Activo / Inactivo) */}
      {columnasVisibles.estado && (
        <td className="table-cell-body whitespace-nowrap">
          {persona.bautizado ? (
            <span className="badge-bautizado">
              ✨ Bautizado
            </span>
          ) : (
            <span className={activo ? 'badge-activo' : 'badge-inactivo'}>
              {activo ? 'Activo' : 'Inactivo'}
            </span>
          )}
        </td>
      )}

      {/* Género */}
      {columnasVisibles.genero && (
        <td className="table-cell-body text-slate-600 whitespace-nowrap">
          {persona.genero ? (persona.genero === 'femenino' ? 'Femenino' : 'Masculino') : <SinRegistro />}
        </td>
      )}

      {/* Celular */}
      {columnasVisibles.celular && (
        <td className="table-cell-body text-slate-500 whitespace-nowrap">
          {persona.celular || <SinRegistro />}
        </td>
      )}

      {columnasVisibles.confirmacionCelular && (
        <td className="table-cell-body whitespace-nowrap">
          <span
            className={
              estadoCel.requiereConfirmacion
                ? 'text-amber-700 font-bold'
                : 'text-emerald-700 font-semibold'
            }
            title={
              persona.celular_confirmado_en
                ? `Última confirmación: ${persona.celular_confirmado_en}`
                : 'Nunca confirmado'
            }
          >
            {estadoCel.etiqueta}
          </span>
        </td>
      )}

      {/* Referencia y Parentesco */}
      {columnasVisibles.referencia && (
        <td className="table-cell-body whitespace-nowrap">
          {persona.referencia_invitado ? (
            <div className="flex items-center gap-2">
              {persona.parentesco && (
                <span className="badge-parentesco">
                  {persona.parentesco}
                </span>
              )}
              <span className="text-slate-400 font-bold text-xs">➔</span>
              <span 
                className={esVisita ? 'badge-referencia-visita' : 'badge-referencia-miembro'}
                title={persona.referencia_invitado}
              >
                {persona.referencia_invitado}
              </span>
            </div>
          ) : (
            <span className="text-slate-300">—</span>
          )}
        </td>
      )}

      {columnasVisibles.observaciones && (
        <td className="table-cell-body text-slate-600">
          <div
            className="min-w-0 max-w-[200px] truncate"
            title={persona.observaciones || ''}
          >
            {persona.observaciones || '—'}
          </div>
        </td>
      )}

      {/* Asistencias Mes */}
      {columnasVisibles.mes && (
        <td className="table-cell-body text-center whitespace-nowrap">
          <span className={asistenciasMes > 0 ? 'counter-asistencia-active' : 'counter-asistencia-empty'}>
            {asistenciasMes}
          </span>
        </td>
      )}

      {/* Asistencias Año */}
      {columnasVisibles.anio && (
        <td className="table-cell-body text-center whitespace-nowrap">
          <span className={asistenciasAnio > 0 ? 'counter-asistencia-active-emerald' : 'counter-asistencia-empty'}>
            {asistenciasAnio}
          </span>
        </td>
      )}

      {/* Última Asistencia */}
      {columnasVisibles.ultima && (
        <td className="table-cell-body text-right text-slate-500 whitespace-nowrap">
          <span className="text-[11px]">{ultimaAsisLabel}</span>
        </td>
      )}
    </tr>
  );
}

const SinRegistro = () => (
  <span className="badge-sin-registro">
    Sin Registro
  </span>
);