import { useState, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import ModalEditarPersona from './modales/ModalEditarPersona';
import ModalEliminarPersona from './modales/ModalEliminarPersona';
import { Persona } from './ListaPersonas';

interface PerfilPersonaProps {
  persona: Persona;
  onVolver: () => void;
  onActualizar: () => void;
  onEliminado: () => void;
  setPersonaSeleccionada: (p: Persona) => void;
}

export default function PerfilPersona({ 
  persona, 
  onVolver, 
  onActualizar, 
  onEliminado, 
  setPersonaSeleccionada 
}: PerfilPersonaProps) {
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [modalEliminarAbierto, setModalEliminarAbierto] = useState(false);

  const toggleBautizado = async () => {
    const nuevoEstado = !persona.bautizado;
    const { error } = await supabase
      .from('personas')
      .update({ bautizado: nuevoEstado })
      .eq('id', persona.id);

    if (!error) {
      setPersonaSeleccionada({ ...persona, bautizado: nuevoEstado });
      onActualizar();
    }
  };

  const ordenadasDesc = useMemo(() => {
    return [...(persona.asistencias || [])].sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [persona.asistencias]);

  // CÁLCULO DE MÉTRICAS (MES Y AÑO ACTUAL)
  const { asistenciasMesActual, asistenciasAnioActual } = useMemo(() => {
    const hoy = new Date();
    const anioActual = hoy.getFullYear();
    const mesActual = hoy.getMonth(); // 0 a 11

    let mesCount = 0;
    let anioCount = 0;

    (persona.asistencias || []).forEach(asistencia => {
      if (!asistencia.fecha) return;
      const [year, month] = asistencia.fecha.split('-').map(Number);
      
      if (year === anioActual) {
        anioCount++;
        if (month - 1 === mesActual) {
          mesCount++;
        }
      }
    });

    return {
      asistenciasMesActual: mesCount,
      asistenciasAnioActual: anioCount
    };
  }, [persona.asistencias]);

  return (
    <div className="w-full space-y-6 animate-fade-in transition-all duration-300 ease-in-out">
      {/* NAVEGACIÓN SUPERIOR */}
      <div className="flex items-center justify-between">
        <button
          onClick={onVolver}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition shadow-sm cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Volver al listado
        </button>
        <div className="flex items-center gap-2">
          {persona.bautizado && (
            <span className="px-3 py-1.5 bg-amber-50 text-amber-700 font-bold text-xs rounded-xl border border-amber-200">
              ✨ Bautizado
            </span>
          )}
          <div className="px-4 py-2 bg-blue-50 text-blue-700 font-bold text-xs rounded-xl">
            Perfil de miembro
          </div>
        </div>
      </div>

      {/* DETALLES DEL MIEMBRO Y ACCIONES */}
      <div className="w-full bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5 w-full md:w-auto justify-start">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800 uppercase tracking-wide leading-none">
                {persona.nombre}
              </h2>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
              <span>📞 {persona.celular || 'Sin celular'}</span>
              {persona.referencia_invitado && (
                <span className="border-l border-slate-200 pl-4">
                  👤 Invitado por: <strong className="text-slate-700 uppercase tracking-wider">{persona.referencia_invitado}</strong>
                </span>
              )}
            </div>

            {/* OBSERVACIONES */}
            {persona.observaciones && (
              <p className="text-xs text-slate-500 italic bg-slate-50 p-3 rounded-2xl border border-slate-100 mt-4 max-w-2xl">
                📝 <strong className="not-italic text-slate-700">Observaciones:</strong> {persona.observaciones}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
          {/* Botón Bautizado / Desmarcar */}
          {/* Botón Bautizado / Desmarcar */}
          <button 
            onClick={toggleBautizado}
            className={`px-3.5 py-2.5 font-bold text-xs rounded-xl transition shadow-sm cursor-pointer flex items-center gap-1.5 ${
              persona.bautizado 
                ? 'bg-amber-100 hover:bg-amber-200 text-amber-800' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            title={persona.bautizado ? 'Quitar Bautizado' : 'Marcar Bautizado'}
          >
            <span className="text-sm leading-none">✨</span>
            <span className="sm:hidden">
              {persona.bautizado ? 'Quitar' : 'Marcar como Bautizado'}
            </span>
            <span className="hidden sm:inline">
              {persona.bautizado ? 'Quitar Bautizado' : 'Marcar Bautizado'}
            </span>
          </button>

          {/* Botón Eliminar */}
          <button 
            onClick={() => setModalEliminarAbierto(true)}
            className="px-3.5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl transition shadow-sm cursor-pointer flex items-center gap-1.5"
            title="Eliminar miembro"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span className="hidden sm:inline">Eliminar miembro</span>
          </button>

          {/* Botón Editar */}
          <button 
            onClick={() => setModalEditarAbierto(true)}
            className="px-3.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-sm cursor-pointer flex items-center gap-1.5"
            title="Editar datos"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <span className="hidden sm:inline">Editar datos</span>
          </button>
        </div>
      </div>

      {/* TARJETAS DE RESUMEN / MÉTRICAS DE ASISTENCIA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Asistencias este mes</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{asistenciasMesActual}</h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-lg">
            📅
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Asistencias este año</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{asistenciasAnioActual}</h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
            📊
          </div>
        </div>
      </div>

      {/* HISTORIAL DE ASISTENCIAS */}
      <div className="w-full bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm space-y-4">
        <h3 className="text-[16px] font-bold text-slate-800 uppercase tracking-tight">📅 Historial de asistencias</h3>
        <div className="w-full overflow-x-auto rounded-2xl border border-slate-100/80">
          <table className="w-full min-w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/60">
                <th className="py-3.5 px-4">Fecha registrada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
              {ordenadasDesc.length === 0 ? (
                <tr>
                  <td className="text-center py-12 text-slate-400 font-medium bg-slate-50/20">
                    Esta persona aún no cuenta con registros de asistencia en el sistema.
                  </td>
                </tr>
              ) : (
                ordenadasDesc.map((asistencia) => (
                  <tr key={asistencia.id} className="hover:bg-slate-50/40 transition">
                    <td className="py-3.5 px-4 text-slate-700 font-bold capitalize flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                      {new Date(asistencia.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALES */}
      {modalEditarAbierto && (
        <ModalEditarPersona 
          persona={persona}
          onClose={() => setModalEditarAbierto(false)}
          onGuardado={async () => {
            setModalEditarAbierto(false);
            onActualizar();
          }}
        />
      )}

      {modalEliminarAbierto && (
        <ModalEliminarPersona 
          id={persona.id}
          nombrePersona={persona.nombre}
          onClose={() => setModalEliminarAbierto(false)}
          onConfirmado={async () => {
            setModalEliminarAbierto(false);
            onEliminado();
          }}
        />
      )}
    </div>
  );
}