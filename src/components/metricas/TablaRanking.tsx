// src/components/metricas/TablaRanking.tsx

import { TopAsistencia } from '../../utils/exportarMetricasExcel';

interface Props {
  topAsistencias: TopAsistencia[];
  anioSeleccionado: number;
  setAnioSeleccionado: (anio: number) => void;
  aniosDisponibles: number[];
}

export default function TablaRanking({
  topAsistencias,
  anioSeleccionado,
  setAnioSeleccionado,
  aniosDisponibles
}: Props) {
  const anioActualSystema = new Date().getFullYear();
  const esAnioActual = anioSeleccionado === anioActualSystema;

  return (
    <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-100">
      {/* Encabezado con título y selector dinámico */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          🏆 Top 10 Asistentes Destacados
        </h3>

        {aniosDisponibles.length > 0 && (
          <div className="flex items-center gap-2">
            <label htmlFor="filtro-anio" className="text-[11px] font-bold text-slate-500 uppercase">
              Año:
            </label>
            <select
              id="filtro-anio"
              value={anioSeleccionado}
              onChange={(e) => setAnioSeleccionado(Number(e.target.value))}
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
            >
              {aniosDisponibles.map((anio) => (
                <option key={anio} value={anio}>
                  {anio}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse table-auto">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100">
              <th className="py-3 px-2 sm:px-4 rounded-l-xl w-10 text-center">Pos.</th>
              <th className="py-3 px-2 sm:px-4">Nombre</th>
              
              {/* Columna MES solo si es el año actual */}
              {esAnioActual && (
                <th className="py-3 px-2 sm:px-4 text-center w-16">Mes</th>
              )}

              <th className={`py-3 px-2 sm:px-4 text-center w-16 ${!esAnioActual ? 'rounded-r-xl' : ''}`}>
                Año
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
            {topAsistencias.map((persona, index) => (
              <tr key={persona.persona_id} className="hover:bg-slate-50/80 transition">
                <td className="py-3 px-2 sm:px-4 text-xs font-black text-center">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                </td>

                <td className="py-3 px-2 sm:px-4 font-bold text-slate-800 uppercase text-xs">
                  <div className="min-w-0 max-w-[150px] sm:max-w-xs truncate" title={persona.nombre}>
                    {persona.nombre}
                  </div>
                </td>

                {esAnioActual && (
                  <td className="py-3 px-2 sm:px-4 text-center">
                    <span className="inline-block bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-extrabold text-[11px]">
                      {persona.asistencias_mes_actual}
                    </span>
                  </td>
                )}

                <td className="py-3 px-2 sm:px-4 text-center">
                  <span className="inline-block bg-emerald-50 text-emerald-600 px-2 py-1 rounded-md font-extrabold text-[11px]">
                    {persona.total_asistencias_anio}
                  </span>
                </td>
              </tr>
            ))}

            {topAsistencias.length === 0 && (
              <tr>
                <td colSpan={esAnioActual ? 4 : 3} className="py-8 text-center text-slate-400 font-medium">
                  No hay asistencias registradas para el año {anioSeleccionado}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}