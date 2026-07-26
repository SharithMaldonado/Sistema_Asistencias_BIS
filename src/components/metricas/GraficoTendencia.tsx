// src/components/metricas/GraficoTendencia.tsx

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Filler,
  ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { IconGrafico } from '../common/Icons';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  ChartTooltip, 
  Filler
);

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

  const opcionesGrafico: ChartOptions<'line'> = {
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
        ticks: { font: { size: 10 }, color: '#94a3b8' }
      },
      y: { 
        border: { dash: [4, 4] }, 
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10 }, color: '#94a3b8', stepSize: 1 },
        beginAtZero: true
      }
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 6,
        backgroundColor: '#2563eb',
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    }
  };

  const datosGrafico = {
    labels: historico.map(item => formatearFechaGrafico(item.fecha)), 
    datasets: [
      {
        fill: true,
        data: historico.map(item => item.total_asistencias),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        tension: 0, // <--- Con tension: 0 las líneas se conectan rectas e hiperprecisas
        borderWidth: 2.5,
      },
    ],
  };

  const totalHoy = historico[historico.length - 1]?.total_asistencias || 0;

  return (
    <div className="chart-card-container">
      {/* SECCIÓN DEL GRÁFICO */}
      <div className="md:col-span-2">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Tendencia de Asistencia Reciente
          </h3>
          <span className="badge-chart-status">
            Últimas fechas
          </span>
        </div>
        
        <div className="h-48 w-full flex items-center justify-center">
          {historico.length > 0 ? (
            <Line options={opcionesGrafico} data={datosGrafico} />
          ) : (
            <p className="text-xs text-slate-400 font-medium">
              Sin datos históricos suficientes.
            </p>
          )}
        </div>
      </div>

      {/* PANEL LATERAL DE RESUMEN */}
      <div className="chart-summary-box">
        <div className="flex items-center gap-3">
          <div className="icon-box-blue w-8 h-8 rounded-lg shrink-0">
            <IconGrafico />
          </div>
          <div>
            <span className="text-3xl font-black text-slate-900 leading-none block">
              {totalHoy}
            </span>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              Asistencias Última Fecha
            </p>
          </div>
        </div>

        <div className="h-px bg-slate-200/60" />

        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
          Métricas sincronizadas automáticamente según los registros de asistencia de las reuniones.
        </p>
      </div>
    </div>
  );
}