import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartTooltip, Legend);

export interface HistoricoAsistencia {
  fecha: string;
  total_asistencias: number;
}

interface Props {
  historico: HistoricoAsistencia[];
}

export default function GraficoTendencia({ historico }: Props) {
  const formatearFechaGrafico = (fechaStr: string) => {
    if (!fechaStr) return '';
    const fecha = new Date(fechaStr + 'T00:00:00');
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  const opcionesGrafico: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        titleFont: { size: 12, weight: 'bold' },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 10,
        displayColors: false,
        callbacks: {
          label: (context) => `Asistencias: ${context.raw}`
        }
      }
    },
    scales: {
      x: { 
        grid: { display: false },
        ticks: { font: { size: 10, weight: 'normal' }, color: '#94a3b8' }
      },
      y: { 
        border: { dash: [4, 4] }, 
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10 }, color: '#94a3b8', stepSize: 1 }
      }
    }
  };

  const datosGrafico = {
    labels: historico.map(item => formatearFechaGrafico(item.fecha)), 
    datasets: [
      {
        data: historico.map(item => item.total_asistencias),
        backgroundColor: '#3b82f6',
        hoverBackgroundColor: '#2563eb',
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 32,
      },
    ],
  };

  const totalHoy = historico[historico.length - 1]?.total_asistencias || 0;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
      <div className="md:col-span-2">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tendencia de Asistencia Reciente</h3>
          <span className="text-[10px] bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-md">Últimas fechas</span>
        </div>
        <div className="h-48 w-full flex items-center justify-center">
          {historico.length > 0 ? (
            <Bar options={opcionesGrafico} data={datosGrafico} />
          ) : (
            <p className="text-xs text-slate-400 font-medium">Sin datos históricos suficientes.</p>
          )}
        </div>
      </div>

      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4 h-full flex flex-col justify-center">
        <div>
          <span className="text-3xl font-black text-slate-900 leading-none">{totalHoy}</span>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1">Asistencias Última Fecha</p>
        </div>
        <div className="height: 1px bg-slate-200/60"></div>
        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
          Métricas sincronizadas automáticamente según los registros de asistencia de las reuniones.
        </p>
      </div>
    </div>
  );
}