import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import GraficoTendencia, { HistoricoAsistencia } from './GraficoTendencia';
import TablaRanking from './TablaRanking';
import SeccionAlertas from './SeccionAlertas';
import { exportarMetricasAExcel, TopAsistencia, AlertaDesercion } from '../../utils/exportarMetricasExcel';

export default function PanelMetricas() {
  const [topAsistencias, setTopAsistencias] = useState<TopAsistencia[]>([]);
  const [alertas, setAlertas] = useState<AlertaDesercion[]>([]);
  const [historico, setHistorico] = useState<HistoricoAsistencia[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      setCargando(true);

      const [resTop, resAlertas, resHistorico] = await Promise.all([
        supabase
          .from('metricas_asistencia_total')
          .select('*')
          .order('total_asistencias_anio', { ascending: false })
          .limit(10),
        supabase
          .from('alerta_desercion')
          .select('*')
          .order('dias_ausente', { ascending: false }),
        supabase
          .from('metricas_asistencia_historica')
          .select('*')
      ]);

      setTopAsistencias(resTop.data || []);
      setAlertas(resAlertas.data || []);
      setHistorico(resHistorico.data ? [...resHistorico.data].reverse() : []);

      setCargando(false);
    };

    cargarDatos();
  }, []);

  if (cargando) {
    return (
      <div className="w-full space-y-6 animate-pulse">
        <div className="h-20 bg-slate-100 rounded-2xl"></div>
        <div className="h-64 bg-slate-100 rounded-3xl"></div>
        <div className="h-48 bg-slate-100 rounded-3xl"></div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 animate-fade-in pb-8 transition-all duration-300">
      {/* ENCABEZADO */}
      <div className="flex flex-wrap sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">DASHBOARD</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportarMetricasAExcel(topAsistencias, alertas)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/15 transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16v1a3 3 0 003 3h12a3 3 0 003-3v1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Descargar
          </button>
        </div>
        <div>
          
          <p className="text-xs text-slate-400 font-medium">Visualiza métricas clave y exporta reportes detallados</p>
        </div>
      </div>

      {/* GRÁFICO DE TENDENCIA */}
      <GraficoTendencia historico={historico} />

      {/* RANKING TOP 10 */}
      <TablaRanking topAsistencias={topAsistencias} />

      {/* SECCIÓN ALERTAS */}
      <SeccionAlertas alertas={alertas} />
    </div>
  );
}