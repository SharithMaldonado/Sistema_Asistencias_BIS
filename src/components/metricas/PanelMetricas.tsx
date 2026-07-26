// src/components/metricas/PanelMetricas.tsx

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import GraficoTendencia, { HistoricoAsistencia } from './GraficoTendencia';
import GraficoGenero from './GraficoGenero';
import GraficoFidelizacion, { PersonaFidelizacion } from './GraficoFidelizacion';
import TablaRanking from './TablaRanking';
import SeccionAlertas from './SeccionAlertas';
import { exportarMetricasAExcel, TopAsistencia, AlertaDesercion } from '../../utils/exportarMetricasExcel';
import { IconDownload, IconDashboard } from '../common/Icons';

export default function PanelMetricas() {
  const anioActual = new Date().getFullYear();
  const [anioSeleccionado, setAnioSeleccionado] = useState<number>(anioActual);
  const [aniosDisponibles, setAniosDisponibles] = useState<number[]>([anioActual]);

  const [topAsistencias, setTopAsistencias] = useState<TopAsistencia[]>([]);
  const [alertas, setAlertas] = useState<AlertaDesercion[]>([]);
  const [historico, setHistorico] = useState<HistoricoAsistencia[]>([]);
  
  const [genero, setGenero] = useState({ hombres: 0, mujeres: 0 });
  const [fielesList, setFielesList] = useState<PersonaFidelizacion[]>([]);
  const [esporadicosList, setEsporadicosList] = useState<PersonaFidelizacion[]>([]);
  
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const obtenerAnios = async () => {
      const { data } = await supabase
        .from('metricas_asistencia_total')
        .select('anio');

      if (data && data.length > 0) {
        const unicos = Array.from(new Set(data.map((item: { anio: number }) => Number(item.anio))))
          .filter((a) => !isNaN(a) && a > 0)
          .sort((a, b) => b - a);

        if (unicos.length > 0) {
          setAniosDisponibles(unicos);
          if (!unicos.includes(anioSeleccionado)) {
            setAnioSeleccionado(unicos[0]);
          }
        }
      }
    };

    obtenerAnios();
  }, []);

  useEffect(() => {
    const cargarDatos = async () => {
      setCargando(true);

      try {
        const [resTop, resAlertas, resHistorico] = await Promise.all([
          supabase
            .from('metricas_asistencia_total')
            .select('*')
            .eq('anio', anioSeleccionado)
            .order('total_asistencias_anio', { ascending: false }),
          supabase
            .from('alerta_desercion')
            .select('*')
            .order('dias_ausente', { ascending: false }),
          supabase
            .from('metricas_asistencia_historica')
            .select('*')
        ]);

        const datosTotalesAnio = resTop.data || [];
        setTopAsistencias(datosTotalesAnio.slice(0, 10));
        setAlertas(resAlertas.data || []);

        const datosHistoricos = resHistorico.data ? [...resHistorico.data].reverse() : [];
        setHistorico(datosHistoricos);

        // --- CLASIFICACIÓN ESTRICTA PARA FIDELIZACIÓN ---
        if (datosTotalesAnio.length > 0) {
          const habituales: PersonaFidelizacion[] = [];
          const esporadicos: PersonaFidelizacion[] = [];

          let hombresCount = 0;
          let mujeresCount = 0;

          const umbralHabitual = 6; 
          const umbralMinimoEsporadico = 2;

          datosTotalesAnio.forEach((item: any) => {
            const totalAsist = Number(item.total_asistencias_anio) || 0;

            const rawGenero = String(item.genero || item.sexo || '').trim().toLowerCase();
            if (['m', 'masculino', 'hombre', 'h', '1'].includes(rawGenero)) {
              hombresCount++;
            } else if (['f', 'femenino', 'mujer', '2'].includes(rawGenero)) {
              mujeresCount++;
            }

            const nombreObtenido = 
              item.nombre_completo || 
              (item.nombre ? `${item.nombre} ${item.apellido || ''}` : null) ||
              (item.nombres ? `${item.nombres} ${item.apellidos || ''}` : null) ||
              item.persona_nombre ||
              'Persona';

            const objPersona: PersonaFidelizacion = {
              persona_id: item.persona_id || item.id,
              nombre_completo: nombreObtenido.trim(),
              total_asistencias_anio: totalAsist
            };

            if (totalAsist >= umbralHabitual) {
              habituales.push(objPersona);
            } else if (totalAsist >= umbralMinimoEsporadico) {
              esporadicos.push(objPersona);
            }
          });

          setFielesList(habituales);
          setEsporadicosList(esporadicos);

          if (hombresCount === 0 && mujeresCount === 0) {
            const idsPersonas = datosTotalesAnio
              .map((p: any) => p.persona_id || p.id)
              .filter(Boolean);

            if (idsPersonas.length > 0) {
              const { data: dataPersonas, error } = await supabase
                .from('personas')
                .select('id, genero')
                .in('id', idsPersonas);

              if (!error && dataPersonas) {
                let h = 0;
                let m = 0;

                dataPersonas.forEach((p: any) => {
                  const g = String(p.genero || '').trim().toLowerCase();
                  if (['m', 'masculino', 'hombre', 'h', '1'].includes(g)) h++;
                  else if (['f', 'femenino', 'mujer', '2'].includes(g)) m++;
                });

                setGenero({ hombres: h, mujeres: m });
              }
            }
          } else {
            setGenero({ hombres: hombresCount, mujeres: mujeresCount });
          }
        }

      } catch (error) {
        console.error("Error al cargar datos:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, [anioSeleccionado]);

  if (cargando) {
    return (
      <div className="w-full space-y-6">
        <div className="skeleton-box h-20" />
        <div className="skeleton-box h-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="skeleton-box h-52" />
          <div className="skeleton-box h-52" />
        </div>
        <div className="skeleton-box h-48" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 animate-fade-in pb-8 transition-all duration-300">
      
      <div className="card-header flex flex-wrap sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="icon-box-blue w-9 h-9 rounded-xl">
            <IconDashboard />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
              Dashboard de Métricas
            </h2>
            <p className="text-[11px] text-slate-400 font-medium">
              Análisis de asistencia y alertas de seguimiento
            </p>
          </div>
        </div>

        <button
          onClick={() => exportarMetricasAExcel(topAsistencias, alertas)}
          className="btn-excel"
          type="button"
        >
          <IconDownload />
          <span>Exportar a Excel</span>
        </button>
      </div>

      <GraficoTendencia historico={historico} />

      {/* Tabla de Ranking colocada antes de los gráficos de dona */}
      <TablaRanking
        topAsistencias={topAsistencias}
        anioSeleccionado={anioSeleccionado}
        setAnioSeleccionado={setAnioSeleccionado}
        aniosDisponibles={aniosDisponibles}
      />

      {/* Gráficos de dona movidos abajo de la Tabla Ranking */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GraficoGenero hombres={genero.hombres} mujeres={genero.mujeres} />
        <GraficoFidelizacion 
          fielesList={fielesList}
          esporadicosList={esporadicosList}
        />
      </div>

      <SeccionAlertas alertas={alertas} />
    </div>
  );
}