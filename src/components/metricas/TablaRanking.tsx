import { TopAsistencia } from '../../utils/exportarMetricasExcel';

interface Props {
  topAsistencias: TopAsistencia[];
}

export default function TablaRanking({ topAsistencias }: Props) {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-100">
      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
        🏆 Top 10 Asistentes Destacados
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse table-auto">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100">
              <th className="py-3 px-2 sm:px-4 rounded-l-xl w-10 text-center">Pos.</th>
              <th className="py-3 px-2 sm:px-4">Nombre</th>
              <th className="py-3 px-2 sm:px-4 text-center w-16">Mes</th>
              <th className="py-3 px-2 sm:px-4 text-center rounded-r-xl w-16">Año</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
            {topAsistencias.map((persona, index) => (
              <tr key={persona.persona_id} className="hover:bg-slate-50/80 transition">
                <td className="py-3 px-2 sm:px-4 text-xs font-black text-center">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                </td>
                
                {/* Columna de Nombre optimizada con min-w-0 y truncate para que no baje de renglón */}
                <td className="py-3 px-2 sm:px-4 font-bold text-slate-800 uppercase text-xs">
                  <div className="min-w-0 max-w-[150px] sm:max-w-xs truncate" title={persona.nombre}>
                    {persona.nombre}
                  </div>
                </td>

                <td className="py-3 px-2 sm:px-4 text-center">
                  <span className="inline-block bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-extrabold text-[11px]">
                    {persona.asistencias_mes_actual}
                  </span>
                </td>
                
                <td className="py-3 px-2 sm:px-4 text-center">
                  <span className="inline-block bg-emerald-50 text-emerald-600 px-2 py-1 rounded-md font-extrabold text-[11px]">
                    {persona.total_asistencias_anio}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}