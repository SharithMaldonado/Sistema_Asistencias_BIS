// src/components/personas/PerfilPersona.tsx

import { useState, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import ModalEditarPersona from './modales/ModalEditarPersona';
import ModalEliminarPersona from './modales/ModalEliminarPersona';
import HistorialAsistenciasPersona from './HistorialAsistenciasPersona';
import { PerfilPersonaProps } from '../../types/persona';
import { IconVolver, IconTelefono, IconUsuario, IconDocumento, IconTrash, 
  IconEdit, IconCalendario, IconEstadisticas } from '../common/Icons';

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

  const { asistenciasMesActual, asistenciasAnioActual } = useMemo(() => {
    const hoy = new Date();
    const anioActual = hoy.getFullYear();
    const mesActual = hoy.getMonth();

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
          type="button"
          onClick={onVolver}
          className="btn-secondary bg-white border border-slate-200 shadow-xs"
        >
          <IconVolver />
          Volver al listado
        </button>

        <div className="flex items-center gap-2">
          {persona.bautizado && (
            <span className="badge-bautizado flex items-center gap-1 text-xs px-3 py-1.5">
              ✨ Bautizado
            </span>
          )}
          <div className="badge-blue px-3.5 py-1.5 border-none">
            Perfil de miembro
          </div>
        </div>
      </div>

      {/* DETALLES DEL MIEMBRO Y ACCIONES */}
      <div className="card-profile flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5 w-full md:w-auto justify-start">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800 uppercase tracking-wide leading-none">
                {persona.nombre}
              </h2>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500 items-center">
              {/* TELÉFONO */}
              <span className="flex items-center gap-1.5">
                <IconTelefono className="w-4 h-4 text-slate-400 shrink-0" />
                {persona.celular || 'Sin celular'}
              </span>

              {/* REFERENCIA / INVITADO POR Y PARENTESCO */}
              {persona.referencia_invitado && (
                <span className="border-l border-slate-200 pl-4 flex items-center gap-1.5">
                  <IconUsuario className="w-4 h-4 text-slate-400 shrink-0" />
                  Invitado por: <strong className="text-slate-700 uppercase tracking-wider">{persona.referencia_invitado}</strong>
                  
                  {persona.parentesco && (
                    <span className="ml-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-bold text-[10px] uppercase">
                      {persona.parentesco}
                    </span>
                  )}
                </span>
              )}
            </div>

            {persona.observaciones && (
              <p className="box-observation">
                <IconDocumento className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span><strong className="not-italic text-slate-700">Observaciones:</strong> {persona.observaciones}</span>
              </p>
            )}
          </div>
        </div>
        
        {/* BOTONES DE ACCIÓN */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
          <button 
            type="button"
            onClick={toggleBautizado}
            className={persona.bautizado ? 'btn-secondary-amber' : 'btn-secondary'}
            title={persona.bautizado ? 'Quitar Bautizado' : 'Marcar Bautizado'}
          >
            <span>{persona.bautizado ? 'Quitar Bautizado' : 'Marcar Bautizado'}</span>
          </button>

          <button 
            type="button"
            onClick={() => setModalEliminarAbierto(true)}
            className="btn-secondary-red"
            title="Eliminar miembro"
          >
            <IconTrash />
            <span className="hidden sm:inline">Eliminar</span>
          </button>

          <button 
            type="button"
            onClick={() => setModalEditarAbierto(true)}
            className="btn-secondary-blue"
            title="Editar datos"
          >
            <IconEdit />
            <span className="hidden sm:inline">Editar</span>
          </button>
        </div>
      </div>

      {/* RESUMEN DE ASISTENCIAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card-metric">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Asistencias este mes</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{asistenciasMesActual}</h4>
          </div>
          <div className="icon-box-blue">
            <IconCalendario />
          </div>
        </div>

        <div className="card-metric">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Asistencias este año</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{asistenciasAnioActual}</h4>
          </div>
          <div className="icon-box-emerald">
            <IconEstadisticas />
          </div>
        </div>
      </div>

      {/* COMPONENTE HISTORIAL DE ASISTENCIAS */}
      <HistorialAsistenciasPersona asistencias={persona.asistencias} />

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