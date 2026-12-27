// src/components/asistencias/ModuloEntrada/ControlAsistencia.tsx

import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabase';
import { TarjetaFaltantes } from './TarjetaFaltantes';
import { ItemResultadoPersona } from './ItemResultadoPersona';
import { estadoConfirmacionCelular } from '../../../utils/confirmacionCelular';

interface ControlAsistenciaProps {
  onNotificacion: (texto: string, tipo: string) => void;
  onAbrirModal: () => void;
  onActualizarResumen: () => void;
  mensajeGlobal?: { texto: string; tipo: string };
}

export default function ControlAsistencia({ 
  onNotificacion, 
  onAbrirModal, 
  onActualizarResumen,
  mensajeGlobal 
}: ControlAsistenciaProps) {
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);
  
  const [personaSeleccionadaFecha, setPersonaSeleccionadaFecha] = useState<string | null>(null);
  const [fechaPersonalizada, setFechaPersonalizada] = useState('');

  // Datos faltantes
  const [personaFaltante, setPersonaFaltante] = useState<any | null>(null);
  const [fechaPendiente, setFechaPendiente] = useState<string>('');
  const [nuevoCelular, setNuevoCelular] = useState('');
  const [nuevaReferencia, setNuevaReferencia] = useState('');
  const [guardandoFaltantes, setGuardandoFaltantes] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const [confirmacionPendiente, setConfirmacionPendiente] = useState<{
    persona: any;
    fecha: string;
  } | null>(null);
  const [celularEdicion, setCelularEdicion] = useState('');
  const [guardandoConfirmacion, setGuardandoConfirmacion] = useState(false);

  // Debounce de búsqueda
  useEffect(() => {
    const textoBuscado = busqueda.trim();
    if (textoBuscado.length < 2) {
      setResultados([]);
      return;
    }

    const timer = setTimeout(async () => {
      setCargando(true);
      const { data, error } = await supabase
        .from('personas')
        .select('id, nombre, celular, celular_confirmado_en, referencia_invitado, bautizado')
        .ilike('nombre', `%${textoBuscado}%`)
        .limit(10);

      if (!error && data) {
        setResultados(data.filter((p) => !p.bautizado));
      } else {
        setResultados([]);
      }
      setCargando(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [busqueda]);

  const limpiarBuscador = () => {
    setBusqueda('');
    setResultados([]);
    setPersonaSeleccionadaFecha(null);
    setFechaPersonalizada('');
    setPersonaFaltante(null);
    setNuevoCelular('');
    setNuevaReferencia('');
    setConfirmacionPendiente(null);
    setCelularEdicion('');
  };

  const obtenerFechaLocalIso = () => {
    const hoy = new Date();
    const y = hoy.getFullYear();
    const m = String(hoy.getMonth() + 1).padStart(2, '0');
    const d = String(hoy.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const procesarRegistroAsistencia = async (personaId: string, nombre: string, fechaFinal: string) => {
    const { error } = await supabase
      .from('asistencias')
      .insert([{ persona_id: personaId, fecha: fechaFinal }]);

    if (error?.code === '23505') {
      onNotificacion(`¡${nombre} ya fue registrado el ${fechaFinal}!`, 'warning');
    } else if (error) {
      onNotificacion('Error al registrar la asistencia.', 'error');
    } else {
      onNotificacion(`Asistencia registrada (${fechaFinal}): ${nombre}`, 'success');
      onActualizarResumen();
    }

    limpiarBuscador();
  };

  const solicitarAsistencia = (persona: any, fechaAUsar?: string) => {
    const fechaFinal = fechaAUsar || obtenerFechaLocalIso();

    const faltaCelular = !persona.celular?.trim();
    const faltaReferencia = !persona.referencia_invitado?.trim();

    if (faltaCelular && faltaReferencia) {
      setPersonaFaltante(persona);
      setFechaPendiente(fechaFinal);
      setNuevoCelular(persona.celular || '');
      setNuevaReferencia(persona.referencia_invitado || '');
      return;
    }

    const estadoCel = estadoConfirmacionCelular(persona.celular_confirmado_en ?? null);
    if (estadoCel.requiereConfirmacion) {
      setConfirmacionPendiente({ persona, fecha: fechaFinal });
      setCelularEdicion(persona.celular || '');
      return;
    }

    procesarRegistroAsistencia(persona.id, persona.nombre, fechaFinal);
  };

  const confirmarCelularYRegistrar = async (actualizarNumero: boolean) => {
    if (!confirmacionPendiente) return;
    setGuardandoConfirmacion(true);

    const hoy = obtenerFechaLocalIso();
    const updates: Record<string, any> = { celular_confirmado_en: hoy };
    if (actualizarNumero) {
      updates.celular = celularEdicion.trim() || null;
    }

    const { error } = await supabase
      .from('personas')
      .update(updates)
      .eq('id', confirmacionPendiente.persona.id);

    setGuardandoConfirmacion(false);

    if (error) {
      onNotificacion('No se pudo actualizar la confirmación del celular.', 'error');
      return;
    }

    const { persona, fecha } = confirmacionPendiente;
    setConfirmacionPendiente(null);
    await procesarRegistroAsistencia(persona.id, persona.nombre, fecha);
  };

  const guardarFaltantesYRegistrar = async () => {
    if (!personaFaltante) return;
    setGuardandoFaltantes(true);

    const updates: Record<string, any> = {};
    if (nuevoCelular.trim()) {
      updates.celular = nuevoCelular.trim();
      updates.celular_confirmado_en = obtenerFechaLocalIso();
    }
    if (nuevaReferencia.trim()) updates.referencia_invitado = nuevaReferencia.trim().toUpperCase();

    if (Object.keys(updates).length > 0) {
      await supabase.from('personas').update(updates).eq('id', personaFaltante.id);
    }

    setGuardandoFaltantes(false);
    await procesarRegistroAsistencia(personaFaltante.id, personaFaltante.nombre, fechaPendiente);
  };

  return (
    <div className="w-full max-w-3xl bg-white rounded-3xl border border-slate-100 p-8 shadow-sm flex flex-col items-center space-y-6 relative transition-all duration-300 mt-12">
      
      {/* NOTIFICACIÓN FLOTANTE */}
      {mensajeGlobal?.texto && (
        <div className={`absolute -top-12 left-1/2 -translate-x-1/2 w-[90%] max-w-md px-5 py-2.5 rounded-2xl text-xs font-bold text-center shadow-lg border z-[100] transition-all duration-300 animate-fade-in ${
          mensajeGlobal.tipo === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-emerald-500/10' :
          mensajeGlobal.tipo === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800 shadow-amber-500/10' : 
          'bg-rose-50 border-rose-200 text-rose-800 shadow-rose-500/10'
        }`}>
          {mensajeGlobal.texto}
        </div>
      )}

      {/* Ícono & Encabezado */}
      <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm z-10">
        <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </div>

      <div className="text-center space-y-2 z-10">
        <h2 className="text-xl font-bold text-slate-900 uppercase">Registro de Asistencia</h2>
        <p className="text-xs font-bold text-slate-400 tracking-tight">Busca una persona para registrar su asistencia</p>
      </div>

      {/* Buscador */}
      <div className="w-full max-w-lg relative z-10">
        <input
          ref={inputRef}
          type="text"
          className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 text-sm font-semibold text-slate-700 placeholder:text-slate-400 transition focus:outline-none shadow-sm bg-slate-50/50 uppercase"
          placeholder="Buscar por el nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value.toUpperCase())}
        />
        {cargando && <span className="absolute right-4 top-3.5 text-slate-400 text-xs font-semibold animate-pulse">Buscando...</span>}
      </div>

      {/* Confirmación de Celular, Faltantes o Lista de Resultados */}
      {confirmacionPendiente ? (
        <div className="w-full max-w-lg bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-3 z-20">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-amber-900 uppercase">
                Confirmar celular — {confirmacionPendiente.persona.nombre}
              </p>
              <p className="text-[11px] text-amber-800 mt-0.5">
                {estadoConfirmacionCelular(confirmacionPendiente.persona.celular_confirmado_en ?? null).etiqueta}
                {confirmacionPendiente.persona.celular_confirmado_en
                  ? ` · Última vez: ${confirmacionPendiente.persona.celular_confirmado_en}`
                  : ' · Sin confirmación previa'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmacionPendiente(null)}
              className="text-xs font-bold text-amber-700 hover:text-amber-950"
            >
              ✕
            </button>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-amber-900 uppercase mb-1">
              Número registrado
            </label>
            <input
              type="text"
              value={celularEdicion}
              onChange={(e) => setCelularEdicion(e.target.value)}
              placeholder="Sin celular"
              className="filtro-input w-full !bg-white text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={guardandoConfirmacion}
              onClick={() =>
                procesarRegistroAsistencia(
                  confirmacionPendiente.persona.id,
                  confirmacionPendiente.persona.nombre,
                  confirmacionPendiente.fecha
                )
              }
              className="btn-secondary text-xs px-3 py-1.5"
            >
              Solo registrar
            </button>

            {celularEdicion.trim() !== (confirmacionPendiente.persona.celular || '').trim() && (
              <button
                type="button"
                disabled={guardandoConfirmacion}
                onClick={() => confirmarCelularYRegistrar(true)}
                className="btn-primary text-xs px-3 py-1.5"
              >
                Actualizar y confirmar
              </button>
            )}

            <button
              type="button"
              disabled={guardandoConfirmacion}
              onClick={() => confirmarCelularYRegistrar(false)}
              className="btn-emerald text-xs px-3 py-1.5"
            >
              Confirmar hoy
            </button>
          </div>
        </div>
      ) : personaFaltante ? (
        <TarjetaFaltantes
          persona={personaFaltante}
          fecha={fechaPendiente}
          nuevoCelular={nuevoCelular}
          nuevaReferencia={nuevaReferencia}
          guardando={guardandoFaltantes}
          onCelularChange={setNuevoCelular}
          onReferenciaChange={setNuevaReferencia}
          onOmitir={() => procesarRegistroAsistencia(personaFaltante.id, personaFaltante.nombre, fechaPendiente)}
          onGuardar={guardarFaltantesYRegistrar}
        />
      ) : (
        resultados.length > 0 && (
          <div className="w-full max-w-lg bg-white border border-slate-100 rounded-2xl shadow-xl p-2 space-y-2 z-20">
            {resultados.map((persona) => (
              <ItemResultadoPersona
                key={persona.id}
                persona={persona}
                estaSeleccionandoFecha={personaSeleccionadaFecha === persona.id}
                fechaPersonalizada={fechaPersonalizada}
                onToggleFecha={() => setPersonaSeleccionadaFecha(
                  personaSeleccionadaFecha === persona.id ? null : persona.id
                )}
                onFechaChange={setFechaPersonalizada}
                onSolicitar={solicitarAsistencia}
              />
            ))}
          </div>
        )
      )}

      {/* Mensaje Sin Resultados */}
      {busqueda.trim().length >= 2 && resultados.length === 0 && !cargando && !personaFaltante && !confirmacionPendiente && (
        <div className="w-full max-w-lg text-center py-3 px-4 bg-amber-50/60 border border-amber-100 rounded-xl text-xs font-medium text-amber-700 z-10">
          ⚠️ No se encontró ninguna persona con ese nombre.
        </div>
      )}

      {/* Separador y Botón Nueva Persona */}
      <div className="w-full max-w-lg my-6 relative flex items-center justify-center border-t border-slate-200 z-10">
        <span className="absolute bg-white px-3 text-xs font-bold text-slate-300 uppercase tracking-widest">o</span>
      </div>

      <button
        onClick={onAbrirModal}
        className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all duration-200 transform active:scale-[0.96] z-10 cursor-pointer mt-4"
      >
        <span>+</span> Registrar Persona Nueva
      </button>

    </div>
  );
}