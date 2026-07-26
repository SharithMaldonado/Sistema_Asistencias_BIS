// src/components/metricas/HeatmapDomingos.tsx

export interface AsistenciaDomingoMes {
  semana: string;   // Ej: "Dom 1", "Dom 2", "Dom 3", "Dom 4", "Dom 5"
  total: number;    // Total de asistencias registradas ese domingo
}

interface Props {
  datosDomingos: AsistenciaDomingoMes[];
}

export default function HeatmapDomingos({ datosDomingos }: Props) {
  const maxAsistencias = Math.max(...datosDomingos.map(d => d.total), 1);

  const obtenerColorIntensidad = (total: number) => {
    if (total === 0) return 'bg-slate-100 text-slate-400 border-slate-200/60';
    const porcentaje = (total / maxAsistencias) * 100;

    if (porcentaje > 75) return 'bg-blue-600 text-white font-bold border-blue-600 shadow-sm shadow-blue-500/20';
    if (porcentaje > 50) return 'bg-blue-500 text-white font-bold border-blue-500';
    if (porcentaje > 25) return 'bg-blue-200 text-blue-900 font-semibold border-blue-300';
    return 'bg-blue-50 text-blue-700 font-medium border-blue-100';
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Comportamiento por Domingos del Mes
          </h3>
          <p className="text-[11px] text-slate-400 font-medium">Asistencia según el número de domingo</p>
        </div>
      </div>

      {/* Cuadrícula para los 4 o 5 domingos del mes */}
      <div className="grid grid-cols-5 gap-2 pt-2">
        {datosDomingos.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {item.semana}
            </span>
            <div 
              className={`w-full h-16 rounded-2xl border flex flex-col items-center justify-center transition-all duration-300 hover:scale-105 ${obtenerColorIntensidad(item.total)}`}
            >
              <span className="text-base font-black">{item.total}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Leyenda */}
      <div className="flex items-center justify-end gap-2 text-[10px] text-slate-400 pt-2 font-medium">
        <span>Menor afluencia</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-md bg-blue-50 border border-blue-100" />
          <div className="w-3 h-3 rounded-md bg-blue-200" />
          <div className="w-3 h-3 rounded-md bg-blue-500" />
          <div className="w-3 h-3 rounded-md bg-blue-600" />
        </div>
        <span>Mayor afluencia</span>
      </div>
    </div>
  );
}