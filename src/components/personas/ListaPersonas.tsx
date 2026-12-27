// src/components/personas/ListaPersonas.tsx

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import PerfilPersona from './PerfilPersona';
import FiltrosPersonas from './FiltrosPersonas';
import { exportarPersonasAExcel } from '../../utils/exportarExcelUtils';
import { useFiltrosPersonas } from '../../hooks/useFiltrosPersonas';
import { ModalSelectorColumnas } from './modales/ModalSelectorColumnas';
import { FilaPersonaTabla } from './FilaPersonaTabla';
import { Persona } from '../../types/persona';
import { IconDownload, IconReload } from '../common/Icons';

const COLUMNAS_DEFAULT = {
  estado: true, genero: true, celular: true, confirmacionCelular: true, referencia: true, observaciones: true, mes: true, anio: true, ultima: true
};

export default function ListaPersonas() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [personaSeleccionada, setPersonaSeleccionada] = useState<Persona | null>(null);
  const [cargandoPersonas, setCargandoPersonas] = useState(true);
  const [mostrarSelectorColumnas, setMostrarSelectorColumnas] = useState(false);

  const [columnasVisibles, setColumnasVisibles] = useState(() => {
    const guardadas = localStorage.getItem('columnas_visibles_personas');
    return guardadas ? JSON.parse(guardadas) : COLUMNAS_DEFAULT;
  });

  const {
    busqueda, setBusqueda,
    filtroGenero, setFiltroGenero,
    filtroEstado, setFiltroEstado,
    filtroFaltantes, setFiltroFaltantes,
    orden, alternarOrden,
    pagina, setPagina,
    datosProcesados
  } = useFiltrosPersonas(personas);

  const itemsPorPagina = 10;
  const totalPaginas = Math.ceil(datosProcesados.length / itemsPorPagina) || 1;
  const paginados = datosProcesados.slice((pagina - 1) * itemsPorPagina, pagina * itemsPorPagina);

  const cambiarColumnaVisible = (col: string) => {
    const nuevas = { ...columnasVisibles, [col]: !columnasVisibles[col] };
    setColumnasVisibles(nuevas);
    localStorage.setItem('columnas_visibles_personas', JSON.stringify(nuevas));
  };

  const cargarPersonas = async () => {
    setCargandoPersonas(true);
    const { data, error } = await supabase
      .from('personas')
      .select('id, nombre, celular, celular_confirmado_en, referencia_invitado, parentesco, tipo_referencia, genero, bautizado, observaciones, asistencias (id, fecha)');

    if (!error && data) {
      const personasCargadas = data as unknown as Persona[];
      setPersonas(personasCargadas);
      if (personaSeleccionada) {
        const actualizada = personasCargadas.find(p => p.id === personaSeleccionada.id);
        if (actualizada) setPersonaSeleccionada(actualizada);
      }
    }
    setCargandoPersonas(false);
  };

  useEffect(() => { cargarPersonas(); }, []);
  useEffect(() => { setPagina(1); }, [busqueda, filtroGenero, filtroEstado, filtroFaltantes]);

  if (personaSeleccionada) {
    return (
      <PerfilPersona 
        persona={personaSeleccionada}
        setPersonaSeleccionada={setPersonaSeleccionada}
        onVolver={() => setPersonaSeleccionada(null)}
        onActualizar={cargarPersonas}
        onEliminado={() => { setPersonaSeleccionada(null); cargarPersonas(); }}
      />
    );
  }

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-100 p-4 sm:p-8 shadow-sm animate-fade-in relative transition-all">
      
      {/* CABECERA */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-slate-900 uppercase">Lista de Visitas</h2>
          <span className="badge-blue">
            TOTAL : {datosProcesados.length}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMostrarSelectorColumnas(true)}
            className="btn-secondary"
          >
            ⚙️ <span className="hidden sm:inline">Columnas</span>
          </button>

          <button
            onClick={() => exportarPersonasAExcel(datosProcesados)}
            className="btn-emerald"
          >
            <IconDownload />
            <span>Descargar</span>
          </button>

          <button 
            onClick={cargarPersonas} 
            disabled={cargandoPersonas}
            className="btn-icon-ghost"
            title="Recargar datos"
          >
            <IconReload className={`w-5 h-5 ${cargandoPersonas ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>

      {mostrarSelectorColumnas && (
        <ModalSelectorColumnas 
          visibles={columnasVisibles} 
          onToggle={cambiarColumnaVisible} 
          onClose={() => setMostrarSelectorColumnas(false)} 
        />
      )}

      {/* FILTROS REUTILIZADOS */}
      <FiltrosPersonas
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        filtroGenero={filtroGenero}
        setFiltroGenero={setFiltroGenero}
        filtroEstado={filtroEstado}
        setFiltroEstado={setFiltroEstado}
        filtroFaltantes={filtroFaltantes}
        setFiltroFaltantes={setFiltroFaltantes}
      />

      {/* TABLA DE RESULTADOS */}
      <div className="table-container">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="table-header-row">
              <th onClick={() => alternarOrden('nombre')} className="table-header-cell">
                Nombre {orden.col === 'nombre' ? (orden.asc ? '▲' : '▼') : ''}
              </th>
              {columnasVisibles.estado && <th onClick={() => alternarOrden('estado')} className="table-header-cell">Estado {orden.col === 'estado' ? (orden.asc ? '▲' : '▼') : ''}</th>}
              {columnasVisibles.genero && <th onClick={() => alternarOrden('genero')} className="table-header-cell">Género {orden.col === 'genero' ? (orden.asc ? '▲' : '▼') : ''}</th>}
              {columnasVisibles.celular && <th onClick={() => alternarOrden('celular')} className="table-header-cell">Celular {orden.col === 'celular' ? (orden.asc ? '▲' : '▼') : ''}</th>}
              {columnasVisibles.confirmacionCelular && (<th onClick={() => alternarOrden('celular_confirmado_en')} className="table-header-cell">Conf. Cel {orden.col === 'celular_confirmado_en' ? (orden.asc ? '▲' : '▼') : ''}</th>)}
              {columnasVisibles.referencia && <th onClick={() => alternarOrden('referencia_invitado')} className="table-header-cell">Referencia {orden.col === 'referencia_invitado' ? (orden.asc ? '▲' : '▼') : ''}</th>}
              {columnasVisibles.observaciones && <th onClick={() => alternarOrden('observaciones')} className="table-header-cell">Observaciones {orden.col === 'observaciones' ? (orden.asc ? '▲' : '▼') : ''}</th>}
              {columnasVisibles.mes && <th onClick={() => alternarOrden('mes')} className="table-header-cell-center">Mes {orden.col === 'mes' ? (orden.asc ? '▲' : '▼') : ''}</th>}
              {columnasVisibles.anio && <th onClick={() => alternarOrden('anio')} className="table-header-cell-center">Año {orden.col === 'anio' ? (orden.asc ? '▲' : '▼') : ''}</th>}
              {columnasVisibles.ultima && <th onClick={() => alternarOrden('ultima')} className="table-header-cell-right">Última {orden.col === 'ultima' ? (orden.asc ? '▲' : '▼') : ''}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
            {paginados.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-400">
                  {cargandoPersonas ? 'Cargando datos...' : 'No se encontraron personas con los filtros seleccionados.'}
                </td>
              </tr>
            ) : (
              paginados.map((persona) => (
                <FilaPersonaTabla
                  key={persona.id}
                  persona={persona}
                  columnasVisibles={columnasVisibles}
                  onSeleccionar={setPersonaSeleccionada}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINACIÓN */}
      <div className="flex justify-between items-center gap-4 pt-4">
        <button 
          disabled={pagina === 1} 
          onClick={() => setPagina(pagina - 1)} 
          className="btn-pagination"
        >
          Anterior
        </button>

        <span className="text-xs font-bold text-slate-400">
          Pág {pagina} de {totalPaginas}
        </span>

        <button 
          disabled={pagina >= totalPaginas} 
          onClick={() => setPagina(pagina + 1)} 
          className="btn-pagination"
        >
          Siguiente
        </button>
      </div>

    </div>
  );
}