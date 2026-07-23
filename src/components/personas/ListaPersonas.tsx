import { useEffect, useState, useMemo, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { createPortal } from 'react-dom';
import PerfilPersona from './PerfilPersona';
import FiltrosPersonas from './FiltrosPersonas';
import { exportarPersonasAExcel } from '../../utils/exportarExcelUtils';
import { 
  Asistencia, 
  calcularAsistenciasMes, 
  calcularAsistenciasAnio, 
  obtenerUltimaAsistencia, 
  esActivo 
} from '../../utils/asistenciaUtils';

export interface Persona {
  id: string;
  nombre: string;
  celular: string | null;
  referencia_invitado: string | null;
  genero: string | null;
  observaciones: string | null;
  bautizado?: boolean;
  asistencias: Asistencia[];
}

export default function ListaPersonas() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [personaSeleccionada, setPersonaSeleccionada] = useState<Persona | null>(null);
  const [cargandoPersonas, setCargandoPersonas] = useState(true);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroGenero, setFiltroGenero] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [orden, setOrden] = useState<{ col: string; asc: boolean }>({ col: 'nombre', asc: true });
  const [pagina, setPagina] = useState(1);
  const itemsPorPagina = 10;
  const [posicionMenu, setPosicionMenu] = useState({ top: 0, right: 0 });
  const botonRef = useRef<HTMLButtonElement>(null);

  const abrirSelectorColumnas = () => {
    if (!mostrarSelectorColumnas && botonRef.current) {
      const rect = botonRef.current.getBoundingClientRect();
      setPosicionMenu({
        top: rect.bottom + 8, // 8px debajo del botón
        right: window.innerWidth - rect.right
      });
    }
    setMostrarSelectorColumnas(!mostrarSelectorColumnas);
  };
  // Estado para el modal/menú de columnas visibles (Persistente con localStorage)
  const [mostrarSelectorColumnas, setMostrarSelectorColumnas] = useState(false);
  const [columnasVisibles, setColumnasVisibles] = useState(() => {
    const guardadas = localStorage.getItem('columnas_visibles_personas');
    return guardadas ? JSON.parse(guardadas) : {
      estado: true,
      genero: true,
      celular: true,
      referencia: true,
      mes: true,
      anio: true,
      ultima: true
    };
  });

  const cambiarColumnaVisible = (col: string) => {
    const nuevas = { ...columnasVisibles, [col]: !columnasVisibles[col as keyof typeof columnasVisibles] };
    setColumnasVisibles(nuevas);
    localStorage.setItem('columnas_visibles_personas', JSON.stringify(nuevas));
  };

  const cargarPersonas = async () => {
    setCargandoPersonas(true);
    const { data, error } = await supabase
      .from('personas')
      .select(`id, nombre, celular, referencia_invitado, genero, bautizado, asistencias (id, fecha)`);

    if (!error) {
      const personasCargadas = (data as unknown as Persona[]) || [];
      setPersonas(personasCargadas);
      if (personaSeleccionada) {
        const actualizada = personasCargadas.find(p => p.id === personaSeleccionada.id);
        if (actualizada) setPersonaSeleccionada(actualizada);
      }
    }
    setCargandoPersonas(false);
  };

  useEffect(() => { cargarPersonas(); }, []);

  const alternarOrden = (columna: string) => {
    setOrden(prev => ({ col: columna, asc: prev.col === columna ? !prev.asc : true }));
  };

  const datosProcesados = useMemo(() => {
    let filtrados = personas.filter(p => {
      const query = busqueda.toLowerCase();
      const matchBusqueda = !query || 
        (p.nombre || '').toLowerCase().includes(query) ||
        (p.celular || '').toLowerCase().includes(query) ||
        (p.referencia_invitado || '').toLowerCase().includes(query);

      const matchGenero = !filtroGenero || p.genero === filtroGenero;
      let matchEstado = true;

      if (filtroEstado === 'bautizado') matchEstado = !!p.bautizado;
      else if (filtroEstado === 'activo') matchEstado = !p.bautizado && esActivo(p.asistencias);
      else if (filtroEstado === 'inactivo') matchEstado = !p.bautizado && !esActivo(p.asistencias);

      return matchBusqueda && matchGenero && matchEstado;
    });

    filtrados.sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      if (orden.col === 'mes') {
        valA = calcularAsistenciasMes(a.asistencias);
        valB = calcularAsistenciasMes(b.asistencias);
      } else if (orden.col === 'anio') {
        valA = calcularAsistenciasAnio(a.asistencias);
        valB = calcularAsistenciasAnio(b.asistencias);
      } else if (orden.col === 'ultima') {
        const asisA = [...a.asistencias].sort((x, y) => y.fecha.localeCompare(x.fecha))[0];
        const asisB = [...b.asistencias].sort((x, y) => y.fecha.localeCompare(x.fecha))[0];
        valA = asisA ? asisA.fecha : '';
        valB = asisB ? asisB.fecha : '';
      } else if (orden.col === 'estado') {
        valA = a.bautizado ? 2 : (esActivo(a.asistencias) ? 1 : 0);
        valB = b.bautizado ? 2 : (esActivo(b.asistencias) ? 1 : 0);
      } else {
        valA = (a as any)[orden.col] || '';
        valB = (b as any)[orden.col] || '';
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return orden.asc ? valA - valB : valB - valA;
      }
      return orden.asc ? String(valA).localeCompare(String(valB)) : String(valB).localeCompare(String(valA));
    });

    return filtrados;
  }, [personas, busqueda, filtroGenero, filtroEstado, orden]);

  const paginados = datosProcesados.slice((pagina - 1) * itemsPorPagina, pagina * itemsPorPagina);

  // VISTA 1: DETALLE PERFIL
  if (personaSeleccionada) {
    return (
      <PerfilPersona 
        persona={personaSeleccionada}
        setPersonaSeleccionada={setPersonaSeleccionada}
        onVolver={() => setPersonaSeleccionada(null)}
        onActualizar={cargarPersonas}
        onEliminado={() => {
          setPersonaSeleccionada(null);
          cargarPersonas();
        }}
      />
    );
  }

  // VISTA 2: LISTADO GENERAL
  return (
    <div className="w-full bg-white rounded-3xl border border-slate-100 p-4 sm:p-8 shadow-sm animate-fade-in relative transition-all duration-300 ease-in-out">
      
      {/* CABECERA */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-4 relative z-40">
        <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Lista de Visitas</h2>
        
        <div className="flex items-center gap-2">
          {/* Botón para elegir Columnas */}
          <div className="relative">
            <button
              onClick={() => setMostrarSelectorColumnas(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
              title="Personalizar columnas visibles"
            >
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0m-3.75 0H5.25" />
              </svg>
              <span className="hidden sm:inline">Columnas</span>
            </button>

            {/* Modal con Portal aplicado exactamente como tu ejemplo funcional */}
            {mostrarSelectorColumnas && createPortal(
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
                <div className="w-full max-w-xs bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 space-y-3">
                  
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">Mostrar Columnas</span>
                    <button 
                      onClick={() => setMostrarSelectorColumnas(false)}
                      className="w-7 h-7 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full font-bold text-xs transition cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-1">
                    {[
                      { key: 'estado', label: 'Estado' },
                      { key: 'genero', label: 'Género' },
                      { key: 'celular', label: 'Celular' },
                      { key: 'referencia', label: 'Referencia' },
                      { key: 'mes', label: 'Asist. Mes' },
                      { key: 'anio', label: 'Asist. Año' },
                      { key: 'ultima', label: 'Última Asistencia' }
                    ].map(col => (
                      <label key={col.key} className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 rounded-xl cursor-pointer transition">
                        <span className="font-semibold text-slate-700 text-xs">{col.label}</span>
                        <input 
                          type="checkbox" 
                          checked={columnasVisibles[col.key as keyof typeof columnasVisibles]} 
                          onChange={() => cambiarColumnaVisible(col.key)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setMostrarSelectorColumnas(false)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
                    >
                      Aceptar
                    </button>
                  </div>

                </div>
              </div>,
              document.body
            )}
          </div>
          {/* Botón Exportar a Excel */}
          <button
            onClick={() => exportarPersonasAExcel(datosProcesados)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/10 transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            <span>Descargar</span>
          </button>

          {/* Botón Recargar */}
          <button 
            onClick={cargarPersonas} 
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition cursor-pointer"
            title="Recargar"
          >
            <svg className={`w-5 h-5 ${cargandoPersonas ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.122m0-4.991v4.99" />
            </svg>
          </button>
        </div>
      </div>

      {/* FILTROS OPTIMIZADOS (Buscador arriba, Género y Estado en 1 sola línea) */}
      <div className="flex flex-col gap-2 mb-4">
        <input 
          type="text"
          placeholder="Buscar por nombre, celular o referencia..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-400 text-slate-700"
        />
        
        <div className="grid grid-cols-2 gap-2">
          <select
            value={filtroGenero}
            onChange={(e) => setFiltroGenero(e.target.value)}
            className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-400 text-slate-600"
          >
            <option value="">Todos los Géneros</option>
            <option value="masculino">Masculino</option>
            <option value="femenino">Femenino</option>
          </select>

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="w-full p-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-400 text-slate-600"
          >
            <option value="">Todos los Estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
            <option value="bautizado">Bautizado</option>
          </select>
        </div>
      </div>

      {/* CONTENEDOR DE TABLA */}
      <div className="w-full overflow-x-auto rounded-2xl border border-slate-100/80">
        <table className="w-full min-w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/60 select-none">
              <th onClick={() => alternarOrden('nombre')} className="py-3 px-3 cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                Nombre {orden.col === 'nombre' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              {columnasVisibles.estado && (
                <th onClick={() => alternarOrden('estado')} className="py-3 px-3 cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                  Estado {orden.col === 'estado' ? (orden.asc ? '▲' : '▼') : ''}
                </th>
              )}
              {columnasVisibles.genero && (
                <th onClick={() => alternarOrden('genero')} className="py-3 px-3 cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                  Género {orden.col === 'genero' ? (orden.asc ? '▲' : '▼') : ''}
                </th>
              )}
              {columnasVisibles.celular && (
                <th onClick={() => alternarOrden('celular')} className="py-3 px-3 cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                  Celular {orden.col === 'celular' ? (orden.asc ? '▲' : '▼') : ''}
                </th>
              )}
              {columnasVisibles.referencia && (
                <th onClick={() => alternarOrden('referencia_invitado')} className="py-3 px-3 cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                  Referencia {orden.col === 'referencia_invitado' ? (orden.asc ? '▲' : '▼') : ''}
                </th>
              )}
              {columnasVisibles.mes && (
                <th onClick={() => alternarOrden('mes')} className="py-3 px-3 text-center cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                  Mes {orden.col === 'mes' ? (orden.asc ? '▲' : '▼') : ''}
                </th>
              )}
              {columnasVisibles.anio && (
                <th onClick={() => alternarOrden('anio')} className="py-3 px-3 text-center cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                  Año {orden.col === 'anio' ? (orden.asc ? '▲' : '▼') : ''}
                </th>
              )}
              {columnasVisibles.ultima && (
                <th onClick={() => alternarOrden('ultima')} className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition whitespace-nowrap">
                  Última {orden.col === 'ultima' ? (orden.asc ? '▲' : '▼') : ''}
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
            {paginados.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-400 font-medium">
                  No se encontraron personas con los filtros seleccionados.
                </td>
              </tr>
            ) : (
              paginados.map((persona) => {
                const asistenciasMes = calcularAsistenciasMes(persona.asistencias);
                const asistenciasAnio = calcularAsistenciasAnio(persona.asistencias);
                const ultimaAsisLabel = obtenerUltimaAsistencia(persona.asistencias);
                const activo = esActivo(persona.asistencias);

                return (
                  <tr key={persona.id} className="hover:bg-slate-50/80 transition group">
                    <td className="py-3.5 px-3 uppercase text-slate-800 font-bold whitespace-nowrap">
                      <span onClick={() => setPersonaSeleccionada(persona)} className="cursor-pointer hover:text-blue-600 transition-colors">
                        {persona.nombre}
                      </span>
                    </td>

                    {columnasVisibles.estado && (
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {persona.bautizado ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            ✨ Bautizado
                          </span>
                        ) : (
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${activo ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-400'}`}>
                            {activo ? 'Activo' : 'Inactivo'}
                          </span>
                        )}
                      </td>
                    )}

                    {columnasVisibles.genero && (
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                        {persona.genero ? (persona.genero === 'femenino' ? 'Femenino' : 'Masculino') : '—'}
                      </td>
                    )}

                    {columnasVisibles.celular && (
                      <td className="py-3.5 px-3 text-slate-500 whitespace-nowrap">{persona.celular || '—'}</td>
                    )}

                    {columnasVisibles.referencia && (
                      <td className="py-3.5 px-3 text-slate-600 font-bold uppercase whitespace-nowrap">
                        {persona.referencia_invitado ? (
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px]">👤 {persona.referencia_invitado}</span>
                        ) : <span className="text-slate-300 font-normal">Ninguno</span>}
                      </td>
                    )}

                    {columnasVisibles.mes && (
                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 rounded-md font-extrabold ${asistenciasMes > 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-400'}`}>{asistenciasMes}</span>
                      </td>
                    )}

                    {columnasVisibles.anio && (
                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 rounded-md font-extrabold ${asistenciasAnio > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>{asistenciasAnio}</span>
                      </td>
                    )}

                    {columnasVisibles.ultima && (
                      <td className="py-3.5 px-3 text-right text-slate-500 whitespace-nowrap">
                        <span className="text-[11px]">{ultimaAsisLabel}</span>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINACIÓN */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button 
          disabled={pagina === 1} 
          onClick={() => setPagina(pagina - 1)} 
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
        >
          Anterior
        </button>
        <span className="text-xs font-bold text-slate-400">Pág {pagina}</span>
        <button 
          disabled={paginados.length < itemsPorPagina} 
          onClick={() => setPagina(pagina + 1)} 
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}