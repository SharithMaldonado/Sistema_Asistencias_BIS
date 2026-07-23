import { useState, useMemo } from 'react';
import { AlertaDesercion } from '../../utils/exportarMetricasExcel';

interface Props {
  alertas: AlertaDesercion[];
}

export default function SeccionAlertas({ alertas }: Props) {
  const [busquedaAlerta, setBusquedaAlerta] = useState('');
  const [limiteAlertas, setLimiteAlertas] = useState(5);

  const alertasFiltradas = useMemo(() => {
    return alertas.filter(item => {
      // 1. Filtro de búsqueda por texto (Nombre o Celular)
      const matchBusqueda =
        item.nombre.toLowerCase().includes(busquedaAlerta.toLowerCase()) ||
        (item.celular && item.celular.includes(busquedaAlerta));

      // 2. Condición principal: ≥ 20 asistencias en el año Y ≥ 60 días de ausencia (2 meses)
      const tiene20oMasAsistencias = item.total_asistencias_historico >= 20;
      const ausenteDosMeses = item.dias_ausente >= 60;

      return matchBusqueda && tiene20oMasAsistencias && ausenteDosMeses;
    });
  }, [alertas, busquedaAlerta]);

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
      {/* ENCABEZADO Y BUSCADOR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-2">
            🚨 Alerta Alta Fidelidad en Riesgo ({alertasFiltradas.length})
          </h3>
          <p className="text-[10px] text-slate-400 font-medium mt-0.5">
            Personas con ≥ 20 asistencias en el último año sin asistir hace 2 meses o más
          </p>
        </div>

        {/* BUSCADOR SIMPLE */}
        <input 
          type="text"
          placeholder="Buscar persona o cel..."
          value={busquedaAlerta}
          onChange={(e) => setBusquedaAlerta(e.target.value)}
          className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none w-full sm:w-52 transition"
        />
      </div>

      {/* LISTA DE ALERTAS */}
      {alertasFiltradas.length === 0 ? (
        <div className="py-8 text-center bg-slate-50 rounded-2xl border border-slate-100">
          <p className="text-xs font-bold text-slate-500">
            🎉 ¡Excelente! No hay personas de alta asistencia ausentes en los últimos 2 meses.
          </p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
            {alertasFiltradas.slice(0, limiteAlertas).map((item) => (
              <div 
                key={item.persona_id} 
                className="py-3 flex items-center justify-between gap-4 hover:bg-slate-50/60 px-2 rounded-xl transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-slate-800 uppercase text-xs">{item.nombre}</p>
                    
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[9px] font-extrabold rounded-md">
                      ⭐ {item.total_asistencias_historico} asistencias
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span>📞 {item.celular || 'Sin celular'}</span>
                    {item.celular && (
                      <a
                        href={`https://wa.me/${item.celular.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-600 hover:underline font-bold text-[10px]"
                      >
                        Enviar WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="px-2.5 py-1 bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-extrabold rounded-lg inline-block">
                    {item.dias_ausente} días ausente
                  </span>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">
                    Última: {item.ultima_asistencia ? item.ultima_asistencia : 'Sin registros'}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* CONTROL VER MÁS / MENOS */}
          {alertasFiltradas.length > 5 && (
            <div className="text-center pt-2 border-t border-slate-100">
              <button
                onClick={() => setLimiteAlertas(prev => prev === 5 ? alertasFiltradas.length : 5)}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 transition cursor-pointer"
              >
                {limiteAlertas === 5 ? `Ver todas (${alertasFiltradas.length})` : 'Mostrar menos'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}