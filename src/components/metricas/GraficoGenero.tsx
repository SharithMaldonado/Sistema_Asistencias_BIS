// src/components/metricas/GraficoGenero.tsx

import { Chart as ChartJS, ArcElement, Tooltip, Legend, ChartOptions } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

interface Props {
  hombres: number;
  mujeres: number;
}

export default function GraficoGenero({ hombres, mujeres }: Props) {
  const total = hombres + mujeres;
  const porcHombres = total > 0 ? Math.round((hombres / total) * 100) : 0;
  const porcMujeres = total > 0 ? Math.round((mujeres / total) * 100) : 0;

  const data = {
    labels: ['Hombres', 'Mujeres'],
    datasets: [
      {
        data: [hombres, mujeres],
        backgroundColor: ['#6facf7', '#fa84a6'], // Azul y Rosado
        hoverBackgroundColor: ['#1d4ed8', '#db2777'],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        cornerRadius: 10,
      }
    },
    cutout: '75%',
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Distribución por Género
        </h3>
        <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-md">
          Total: {total}
        </span>
      </div>

      <div className="h-44 relative flex items-center justify-center">
        <Doughnut data={data} options={options} />
        {/* Contenido central dentro de la dona */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-black text-slate-800">{total}</span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Personas</span>
        </div>
      </div>

      {/* Leyendas personalizadas */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-center">
        <div className="p-2 rounded-xl bg-blue-50/50">
          <span className="text-[10px] font-bold text-blue-600 uppercase block">Hombres</span>
          <span className="text-base font-black text-blue-900">{hombres} ({porcHombres}%)</span>
        </div>
        <div className="p-2 rounded-xl bg-pink-50/50">
          <span className="text-[10px] font-bold text-pink-600 uppercase block">Mujeres</span>
          <span className="text-base font-black text-pink-900">{mujeres} ({porcMujeres}%)</span>
        </div>
      </div>
    </div>
  );
}