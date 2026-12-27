// src/components/personas/PerfilPersona.tsx

import { useState, useMemo, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import ModalEditarPersona from './modales/ModalEditarPersona';
import ModalEliminarPersona from './modales/ModalEliminarPersona';
import HistorialAsistenciasPersona from './HistorialAsistenciasPersona';
import { PerfilPersonaProps } from '../../types/persona';
import { estadoConfirmacionCelular } from '../../utils/confirmacionCelular';
import {
  IconVolver,
  IconTelefono,
  IconUsuario,
  IconDocumento,
  IconTrash,
  IconEdit,
  IconCalendario,
  IconEstadisticas,
} from '../common/Icons';

const obtenerFechaLocalIso = () => {
  const hoy = new Date();
  const y = hoy.getFullYear();
  const m = String(hoy.getMonth() + 1).padStart(2, '0');
  const d = String(hoy.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function PerfilPersona({
  persona,
  onVolver,
  onActualizar,
  onEliminado,
  setPersonaSeleccionada,
}: PerfilPersonaProps) {
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [modalEliminarAbierto, setModalEliminarAbierto] = useState(false);

  const [fechaConfirmacionInput, setFechaConfirmacionInput] = useState(
    persona.celular_confirmado_en || obtenerFechaLocalIso()
  );
  const [guardandoConfirmacion, setGuardandoConfirmacion] = useState(false);
  const [mensajeConfirmacion, setMensajeConfirmacion] = useState<string | null>(null);

  useEffect(() => {
    setFechaConfirmacionInput(persona.celular_confirmado_en || obtenerFechaLocalIso());
    setMensajeConfirmacion(null);
  }, [persona.id, persona.celular_confirmado_en]);

  const estadoCel = useMemo(
    () => estadoConfirmacionCelular(persona.celular_confirmado_en ?? null),
    [persona.celular_confirmado_en]
  );

  const guardarFechaConfirmacion = async (fechaIso: string) => {
    if (!fechaIso) return;
    setGuardandoConfirmacion(true);
    setMensajeConfirmacion(null);

    const { error } = await supabase
      .from('personas')
      .update({ celular_confirmado_en: fechaIso })
      .eq('id', persona.id);

    setGuardandoConfirmacion(false);

    if (error) {
      setMensajeConfirmacion('No se pudo guardar la fecha de confirmación.');
      return;
    }

    setPersonaSeleccionada({ ...persona, celular_confirmado_en: fechaIso });
    setFechaConfirmacionInput(fechaIso);
    setMensajeConfirmacion('Confirmación guardada.');
    onActualizar();
  };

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

    (persona.asistencias || []).forEach((asistencia) => {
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
      asistenciasAnioActual: anioCount,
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
          <div className="badge-blue px-3.5 py-1.5 border-none">Perfil de miembro</div>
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
                  Invitado por:{' '}
                  <strong className="text-slate-700 uppercase tracking-wider">
                    {persona.referencia_invitado}
                  </strong>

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
                <span>
                  <strong className="not-italic text-slate-700">Observaciones:</strong>{' '}
                  {persona.observaciones}
                </span>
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

      {/* CONFIRMACIÓN DE CELULAR (MANUAL + RÁPIDA) */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Confirmación de celular
            </span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                estadoCel.requiereConfirmacion
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {estadoCel.etiqueta}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Última confirmación:{' '}
            <strong className="text-slate-700">
              {persona.celular_confirmado_en || 'Nunca registrada'}
            </strong>
            {mensajeConfirmacion && (
              <span className="ml-2 text-slate-700 font-semibold">{mensajeConfirmacion}</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex items-center bg-slate-50 hover:bg-slate-100/80 border border-slate-200 focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-200/80 rounded-xl px-3 py-1.5 transition-all">
            <input
              type="date"
              value={fechaConfirmacionInput}
              onChange={(e) => setFechaConfirmacionInput(e.target.value)}
              aria-label="Fecha manual de confirmación de celular"
              className="text-xs font-semibold text-slate-700 bg-transparent border-0 p-0 focus:outline-none focus:ring-0 cursor-pointer tabular-nums [&::-webkit-calendar-picker-indicator]:opacity-60 [&::-webkit-calendar-picker-indicator]:hover:opacity-100 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
            />
          </div>

          <button
            type="button"
            disabled={guardandoConfirmacion || !fechaConfirmacionInput}
            onClick={() => guardarFechaConfirmacion(fechaConfirmacionInput)}
            className="btn-secondary-blue text-xs px-3.5 py-1.5 rounded-xl font-semibold"
          >
            Guardar fecha
          </button>

          <button
            type="button"
            disabled={guardandoConfirmacion}
            onClick={() => guardarFechaConfirmacion(obtenerFechaLocalIso())}
            className="btn-emerald text-xs px-3.5 py-1.5 rounded-xl font-semibold"
          >
            Confirmar hoy
          </button>
        </div>
      </div>

      {/* RESUMEN DE ASISTENCIAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card-metric">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Asistencias este mes
            </p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{asistenciasMesActual}</h4>
          </div>
          <div className="icon-box-blue">
            <IconCalendario />
          </div>
        </div>

        <div className="card-metric">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Asistencias este año
            </p>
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