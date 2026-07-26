// src/components/metricas/GraficoFidelizacion.tsx

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, ChartOptions } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { IconClose } from '../common/Icons';

ChartJS.register(ArcElement, Tooltip, Legend);

export interface PersonaFidelizacion {
  persona_id: string;
  nombre_completo: string;
  total_asistencias_anio: number;
}

interface Props {
  fielesList: PersonaFidelizacion[];
  esporadicosList: PersonaFidelizacion[];
}

export default function GraficoFidelizacion({
  fielesList = [],
  esporadicosList = []
}: Props) {
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<'fieles' | 'esporadicos' | null>(null);

  const fieles = fielesList.length;
  const esporadicos = esporadicosList.length;
  const total = fieles + esporadicos;

  const data = {
    labels: ['Habituales', 'Esporádicos'],
    datasets: [
      {
        data: [fieles, esporadicos],
        // Colores altamente armónicos, luminosos y vivos (Esmeralda puro y Azul brillante)
        backgroundColor: ['#8df0d1', '#96b4d9'],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        backgroundColor: '#0f172a',
        padding: 8,
        cornerRadius: 8,
        displayColors: false,
        yAlign: 'top',
      }
    },
    cutout: '75%',
    onClick: (_, elements) => {
      if (elements.length > 0) {
        const index = elements[0].index;
        if (index === 0) setCategoriaSeleccionada('fieles');
        if (index === 1) setCategoriaSeleccionada('esporadicos');
      }
    }
  };

  const obtenerListaModal = () => {
    if (categoriaSeleccionada === 'fieles') return { titulo: 'Personas Habituales', color: 'text-emerald-700', lista: fielesList };
    if (categoriaSeleccionada === 'esporadicos') return { titulo: 'Personas Esporádicas', color: 'text-blue-700', lista: esporadicosList };
    return { titulo: '', color: '', lista: [] };
  };

  const modalInfo = obtenerListaModal();

  return (
    <>
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Nivel de Retención y Fidelidad
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Presiona en cualquier categoría para ver detalles</p>
          </div>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-lg border border-emerald-100">
            Fidelización
          </span>
        </div>

        <div className="h-44 relative flex items-center justify-center cursor-pointer">
          {total > 0 ? (
            <>
              <Doughnut data={data} options={options} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-800">{total}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total Activos</span>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400 font-medium">Sin datos de fidelización</p>
          )}
        </div>

        {/* Tarjetas clickeables con colores limpios y vivos */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={() => setCategoriaSeleccionada('fieles')}
            className="p-2.5 rounded-2xl bg-emerald-50/80 hover:bg-emerald-100/90 border border-emerald-200/60 transition-all active:scale-95 cursor-pointer text-center shadow-2xs"
          >
            <span className="text-[9px] font-extrabold text-emerald-500 uppercase block">Habituales</span>
            <span className="text-base font-black text-emerald-950">{fieles}</span>
          </button>

          <button
            type="button"
            onClick={() => setCategoriaSeleccionada('esporadicos')}
            className="p-2.5 rounded-2xl bg-blue-50/80 hover:bg-blue-100/90 border border-blue-200/60 transition-all active:scale-95 cursor-pointer text-center shadow-2xs"
          >
            <span className="text-[9px] font-extrabold text-blue-500 uppercase block">Esporádicos</span>
            <span className="text-base font-black text-blue-950">{esporadicos}</span>
          </button>
        </div>
      </div>

      {/* MODAL DETALLE DE PERSONAS */}
      {categoriaSeleccionada && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md opacity-0 animate-fade-in transition-all duration-300 ease-out">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 flex flex-col max-h-[85vh] relative z-10 scale-95 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <div>
                <h3 className={`text-xs sm:text-sm font-black uppercase tracking-wider ${modalInfo.color}`}>
                  {modalInfo.titulo}
                </h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  Total de integrantes: {modalInfo.lista.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCategoriaSeleccionada(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                <IconClose />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 my-3 space-y-2 pr-1 max-h-[50vh]">
              {modalInfo.lista.length > 0 ? (
                modalInfo.lista.map((item, index) => (
                  <div
                    key={item.persona_id || index}
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-100/80 hover:bg-slate-100/60 transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <div className="w-6 h-6 rounded-lg bg-slate-200/80 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                        {index + 1}
                      </div>
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {item.nombre_completo}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-1 rounded-lg border border-slate-200/60 shrink-0">
                      {item.total_asistencias_anio} {item.total_asistencias_anio === 1 ? 'asistencia' : 'asistencias'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-center py-8 text-xs text-slate-400 font-medium">
                  No hay personas registradas en esta categoría.
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => setCategoriaSeleccionada(null)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}
    </>
  );
}