import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabase';

interface ControlAsistenciaProps {
  onNotificacion: (texto: string, tipo: string) => void;
  onAbrirModal: () => void;
  onActualizarResumen: () => void;
}

export default function ControlAsistencia({ 
  onNotificacion, 
  onAbrirModal, 
  onActualizarResumen 
}: ControlAsistenciaProps) {
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);
  
  // Estado para saber a qué persona se le está seleccionando una fecha personalizada
  const [personaSeleccionadaFecha, setPersonaSeleccionadaFecha] = useState<string | null>(null);
  const [fechaPersonalizada, setFechaPersonalizada] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);



  useEffect(() => {
    if (busqueda.trim().length < 2) {
      setResultados([]);
      return;
    }
    const buscar = async () => {
      setCargando(true);
      const { data } = await supabase
        .from('personas')
        .select('id, nombre, celular, bautizado')
        .ilike('nombre', `%${busqueda}%`)
        .or('bautizado.is.null,bautizado.eq.false')
        .limit(5);

      setResultados(data || []);
      setCargando(false);
    };
    buscar();
  }, [busqueda]);

  const marcarAsistencia = async (personaId: string, nombre: string, fechaAUsar?: string) => {
    const hoyObj = new Date();
    const hoyDefault = `${hoyObj.getFullYear()}-${String(hoyObj.getMonth() + 1).padStart(2, '0')}-${String(hoyObj.getDate()).padStart(2, '0')}`;
    
    const fechaFinal = fechaAUsar || hoyDefault;

    const { error } = await supabase
      .from('asistencias')
      .insert([{ persona_id: personaId, fecha: fechaFinal }]);

    if (error) {
      if (error.code === '23505') {
        onNotificacion(`¡${nombre} ya fue registrado el ${fechaFinal}!`, 'warning');
      } else {
        onNotificacion('Error al registrar la asistencia.', 'error');
      }
    } else {
      onNotificacion(`Asistencia registrada (${fechaFinal}): ${nombre}`, 'success');
      setBusqueda('');
      setResultados([]);
      setPersonaSeleccionadaFecha(null);
      setFechaPersonalizada('');
      onActualizarResumen();
    }
  };

  return (
    <div className="w-full max-w-3xl bg-white rounded-3xl border border-slate-100 p-8 shadow-sm flex flex-col items-center space-y-6 relative overflow-hidden transition-all duration-300">
      
      {/* Círculo decorativo */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-slate-50 rounded-full -z-10 pointer-events-none"></div>

      {/* Ícono */}
      <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm z-10">
        <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </div>

      <div className="text-center space-y-2 z-10">
        <h2 className="text-xl font-bold text-slate-900 uppercase">Registro de Asistencia</h2>
        <p className="text-xs font-bold text-slate-400 tracking-tight">Busca una persona para registrar su asistencia</p>
      </div>

      {/* Input de Búsqueda */}
      <div className="w-full max-w-lg relative z-10">
        <div className="absolute left-4 top-3.5 text-slate-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          ref={inputRef}
          type="text"
          className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 text-sm text-slate-700 placeholder:text-slate-400 transition focus:outline-none shadow-sm bg-slate-50/50"
          placeholder="Escribe el nombre de la persona..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {cargando && <span className="absolute right-4 top-3.5 text-slate-400 text-xs font-semibold animate-pulse">Buscando...</span>}
      </div>

      {/* Resultados corregidos con flex alineado y seguro para textos largos */}
      {resultados.length > 0 && (
        <div className="w-full max-w-lg bg-white border border-slate-100 rounded-2xl shadow-xl p-2 space-y-2 z-20">
          {resultados.map((persona) => {
            const estaSeleccionandoFecha = personaSeleccionadaFecha === persona.id;

            return (
              <div key={persona.id} className="flex flex-col p-3 hover:bg-slate-50 rounded-xl transition border border-transparent hover:border-slate-100">
                <div className="flex items-center justify-between gap-3">
                  
                  {/* Nombre y celular con min-w-0 para adaptarse y evitar desarmes */}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-700 uppercase text-xs truncate">{persona.nombre}</p>
                    <p className="text-[11px] text-slate-400">{persona.celular || 'Sin celular'}</p>
                  </div>

                  {/* Botones fijos con shrink-0 para que nunca pierdan su tamaño */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        if (estaSeleccionandoFecha) {
                          setPersonaSeleccionadaFecha(null);
                        } else {
                          setPersonaSeleccionadaFecha(persona.id);
                        }
                      }}
                      className="px-2.5 py-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                      title={estaSeleccionandoFecha ? 'Cancelar' : 'Seleccionar día'}
                    >
                      {estaSeleccionandoFecha ? (
                        <>
                          <span className="text-sm leading-none">✕</span>
                          <span className="hidden sm:inline text-[11px]">Cancelar</span>
                        </>
                      ) : (
                        <>
                          <span>📅</span>
                          <span>Día</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => marcarAsistencia(persona.id, persona.nombre)}
                      className="px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white font-bold text-xs rounded-lg transition cursor-pointer"
                    >
                      <span className="sm:hidden">✓ Hoy</span>
                      <span className="hidden sm:inline">✓ Registrar hoy</span>
                    </button>
                  </div>

                </div>

                {estaSeleccionandoFecha && (
                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center gap-2 animate-fade-in">
                    <input
                      type="date"
                      value={fechaPersonalizada}
                      onChange={(e) => setFechaPersonalizada(e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-700 outline-none focus:border-blue-400 bg-slate-50/50"
                    />
                    <button
                      disabled={!fechaPersonalizada}
                      onClick={() => marcarAsistencia(persona.id, persona.nombre, fechaPersonalizada)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition cursor-pointer"
                    >
                      Guardar
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Sin resultados */}
      {busqueda.trim().length >= 2 && resultados.length === 0 && !cargando && (
        <div className="w-full max-w-lg text-center py-3 px-4 bg-amber-50/60 border border-amber-100 rounded-xl text-xs font-medium text-amber-700 z-10">
          ⚠️ No se encontró ninguna persona con ese nombre.
        </div>
      )}

      {/* Separador */}
      <div className="w-full max-w-lg my-6 relative flex items-center justify-center border-t border-slate-200 z-10">
        <span className="absolute bg-white px-3 text-xs font-bold text-slate-300 uppercase tracking-widest">
          o
        </span>
      </div>

      {/* Botón Registrar Persona Nueva */}
      <button
        onClick={onAbrirModal}
        className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all duration-200 transform active:scale-[0.96] z-10 cursor-pointer"
      >
        <span>+</span> Registrar Persona Nueva
      </button>

    </div>
  );
}