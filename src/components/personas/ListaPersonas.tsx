import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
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

  // VISTA 2: LISTADO GENERAL (SE ELIMINA max-w-5xl Y SE AGREGA TRANSICIÓN SUAVE)
  return (
    <div className="w-full bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm animate-fade-in relative transition-all duration-300 ease-in-out">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Lista de Visitas</h2>
        
        <div className="flex items-center gap-2">
          {/* Botón Exportar a Excel */}
          <button
            onClick={() => exportarPersonasAExcel(datosProcesados)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/10 transition-all duration-200 active:scale-95"
            title="Exportar reporte a Excel"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Descargar Reporte
          </button>

          {/* Botón Recargar */}
          <button 
            onClick={cargarPersonas} 
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
            title="Recargar listado"
          >
            <svg className={`w-5 h-5 ${cargandoPersonas ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.122m0-4.991v4.99" />
            </svg>
          </button>
        </div>
      </div>

      <FiltrosPersonas 
        busqueda={busqueda} setBusqueda={setBusqueda}
        filtroGenero={filtroGenero} setFiltroGenero={setFiltroGenero}
        filtroEstado={filtroEstado} setFiltroEstado={setFiltroEstado}
      />

      {/* Contenedor de Tabla responsivo que aprovecha el 100% del ancho */}
      <div className="w-full overflow-x-auto rounded-2xl border border-slate-100/80">
        <table className="w-full min-w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/60 select-none">
              <th onClick={() => alternarOrden('nombre')} className="py-3.5 px-4 cursor-pointer hover:text-blue-600 transition">
                Nombre {orden.col === 'nombre' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => alternarOrden('estado')} className="py-3.5 px-4 cursor-pointer hover:text-blue-600 transition">
                Estado {orden.col === 'estado' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => alternarOrden('genero')} className="py-3.5 px-4 cursor-pointer hover:text-blue-600 transition">
                Género {orden.col === 'genero' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => alternarOrden('celular')} className="py-3.5 px-4 cursor-pointer hover:text-blue-600 transition">
                Celular {orden.col === 'celular' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => alternarOrden('referencia_invitado')} className="py-3.5 px-4 cursor-pointer hover:text-blue-600 transition">
                Referencia {orden.col === 'referencia_invitado' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => alternarOrden('mes')} className="py-3.5 px-4 text-center cursor-pointer hover:text-blue-600 transition">
                Mes {orden.col === 'mes' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => alternarOrden('anio')} className="py-3.5 px-4 text-center cursor-pointer hover:text-blue-600 transition">
                Año {orden.col === 'anio' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => alternarOrden('ultima')} className="py-3.5 px-4 text-right cursor-pointer hover:text-blue-600 transition">
                Última {orden.col === 'ultima' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
            {paginados.map((persona) => {
              const asistenciasMes = calcularAsistenciasMes(persona.asistencias);
              const asistenciasAnio = calcularAsistenciasAnio(persona.asistencias);
              const ultimaAsisLabel = obtenerUltimaAsistencia(persona.asistencias);
              const activo = esActivo(persona.asistencias);

              return (
                <tr key={persona.id} className="hover:bg-slate-50/80 transition group">
                  <td className="py-4 px-4 uppercase text-slate-800 font-bold whitespace-nowrap">
                    <span onClick={() => setPersonaSeleccionada(persona)} className="cursor-pointer hover:text-blue-600 transition-colors">
                      {persona.nombre}
                    </span>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    {persona.bautizado ? (
                      <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        ✨ Bautizado
                      </span>
                    ) : (
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${activo ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-400'}`}>
                        {activo ? 'Activo' : 'Inactivo'}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-slate-600 whitespace-nowrap">{persona.genero ? (persona.genero === 'femenino' ? 'Femenino' : 'Masculino') : '—'}</td>
                  <td className="py-4 px-4 text-slate-500 whitespace-nowrap">{persona.celular || '—'}</td>
                  <td className="py-4 px-4 text-slate-600 font-bold uppercase whitespace-nowrap">
                    {persona.referencia_invitado ? (
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px]">👤 {persona.referencia_invitado}</span>
                    ) : <span className="text-slate-300 font-normal">Ninguno</span>}
                  </td>
                  <td className="py-4 px-4 text-center whitespace-nowrap">
                    <span className={`inline-block px-2 py-1 rounded-md font-extrabold ${asistenciasMes > 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-400'}`}>{asistenciasMes}</span>
                  </td>
                  <td className="py-4 px-4 text-center whitespace-nowrap">
                    <span className={`inline-block px-2 py-1 rounded-md font-extrabold ${asistenciasAnio > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>{asistenciasAnio}</span>
                  </td>
                  <td className="py-4 px-4 text-right text-slate-500 whitespace-nowrap">
                    <span className="text-[11px]">{ultimaAsisLabel}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button 
          disabled={pagina === 1} 
          onClick={() => setPagina(pagina - 1)} 
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-600 rounded-xl text-xs font-bold transition"
        >
          Anterior
        </button>
        <span className="text-xs font-bold text-slate-400">Pág {pagina}</span>
        <button 
          disabled={paginados.length < itemsPorPagina} 
          onClick={() => setPagina(pagina + 1)} 
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-600 rounded-xl text-xs font-bold transition"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}