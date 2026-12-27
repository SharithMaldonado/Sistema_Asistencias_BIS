// src/components/asistencias/ListaAsistencias.tsx

import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import ModalEliminarAsistencia from './modales/ModalEliminarAsistencia';
import ModalEditarAsistencia from './modales/ModalEditarAsistencia';
import FiltrosAsistencia from './FiltrosAsistencia';
import { descargarComoExcel } from '../../utils/exportarAsistenciasExcel';
import { AsistenciaRegistro, FiltroFecha } from '../../types/asistencia';

type CampoOrden = 'fecha' | 'nombre';
type DireccionOrden = 'asc' | 'desc';

export default function ListaAsistencias() {
  const [asistencias, setAsistencias] = useState<AsistenciaRegistro[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState<AsistenciaRegistro | null>(null);
  const [eliminando, setEliminando] = useState<AsistenciaRegistro | null>(null);
  const [orden, setOrden] = useState<{ campo: CampoOrden; direccion: DireccionOrden }>({
    campo: 'fecha',
    direccion: 'desc',
  });

  const [pagina, setPagina] = useState(1);
  const itemsPorPagina = 10;

  const [fechaFiltro, setFechaFiltro] = useState<FiltroFecha>({ 
    dia: '', 
    mes: '', 
    anio: new Date().getFullYear().toString() 
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    setPagina(1);
  }, [busqueda, fechaFiltro, orden]);

  const alternarOrden = (campo: CampoOrden) => {
    setOrden((prev) => {
      if (prev.campo === campo) {
        return {
          campo,
          direccion: prev.direccion === 'asc' ? 'desc' : 'asc',
        };
      }
      return {
        campo,
        direccion: campo === 'nombre' ? 'asc' : 'desc',
      };
    });
  };

  const cargarDatos = async () => {
    const todasLasAsistencias: AsistenciaRegistro[] = [];
    let desde = 0;
    const paso = 1000;
    let hayMas = true;

    try {
      while (hayMas) {
        const { data, error } = await supabase
          .from('asistencias')
          .select(`id, fecha, personas (nombre)`)
          .order('fecha', { ascending: false })
          .range(desde, desde + paso - 1);

        if (error) {
          console.error("Error al cargar asistencias:", error);
          break;
        }

        if (data && data.length > 0) {
          todasLasAsistencias.push(...(data as unknown as AsistenciaRegistro[]));
          if (data.length < paso) {
            hayMas = false;
          } else {
            desde += paso;
          }
        } else {
          hayMas = false;
        }
      }

      setAsistencias(todasLasAsistencias);
    } catch (err) {
      console.error("Error inesperado en la carga:", err);
    }
  };

  const formatearFechaLegible = (fechaStr: string) => {
    if (!fechaStr) return { largo: '', corto: '' };
    const [anio, mes, dia] = fechaStr.split('-').map(Number);
    const fecha = new Date(anio, mes - 1, dia);
    
    const formatoLargo = new Intl.DateTimeFormat('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const formatoCorto = new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    
    return {
      largo: formatoLargo.format(fecha),
      corto: formatoCorto.format(fecha)
    };
  };

  // Filtrado flexible con Tokenización de palabras + Ordenamiento
  const datosFiltrados = useMemo(() => {
    const filtrados = asistencias.filter((item) => {
      const query = busqueda.toLowerCase().trim();
      let nombreMatch = true;

      if (query) {
        const palabras = query.split(/\s+/);
        const nombrePersona = (item.personas?.nombre || '').toLowerCase();
        nombreMatch = palabras.every(palabra => nombrePersona.includes(palabra));
      }

      const [anio, mes, dia] = item.fecha.split('-');
      const anioMatch = fechaFiltro.anio ? anio === fechaFiltro.anio : true;
      const mesMatch = fechaFiltro.mes ? mes === fechaFiltro.mes.padStart(2, '0') : true;
      const diaMatch = fechaFiltro.dia ? dia === fechaFiltro.dia.padStart(2, '0') : true;

      return nombreMatch && anioMatch && mesMatch && diaMatch;
    });

    return [...filtrados].sort((a, b) => {
      let comparacion = 0;

      if (orden.campo === 'nombre') {
        const nombreA = (a.personas?.nombre || '').trim();
        const nombreB = (b.personas?.nombre || '').trim();
        comparacion = nombreA.localeCompare(nombreB, 'es', { sensitivity: 'base' });
      } else {
        comparacion = a.fecha.localeCompare(b.fecha);
      }

      if (comparacion === 0) {
        comparacion =
          orden.campo === 'nombre'
            ? b.fecha.localeCompare(a.fecha)
            : (a.personas?.nombre || '').localeCompare(b.personas?.nombre || '', 'es', {
                sensitivity: 'base',
              });
      }

      return orden.direccion === 'asc' ? comparacion : -comparacion;
    });
  }, [asistencias, busqueda, fechaFiltro, orden]);

  const totalPaginas = Math.ceil(datosFiltrados.length / itemsPorPagina) || 1;
  const paginados = datosFiltrados.slice((pagina - 1) * itemsPorPagina, pagina * itemsPorPagina);

  const indicadorOrden = (campo: CampoOrden) => {
    if (orden.campo !== campo) return '';
    return orden.direccion === 'asc' ? '▲' : '▼';
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-3xl border border-slate-100 p-4 sm:p-8 shadow-sm space-y-6 transition-all duration-300">
      
      {/* CABECERA */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Lista de Asistencia</h2>
          <span className="badge-blue">
            TOTAL : {datosFiltrados.length}
          </span>
        </div>

        <button 
          onClick={() => descargarComoExcel(datosFiltrados)}
          className="btn-emerald"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Descargar
        </button>
      </div>

      {/* COMPONENTE DE FILTROS */}
      <FiltrosAsistencia 
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        fechaFiltro={fechaFiltro}
        setFechaFiltro={setFechaFiltro}
      />

      {/* TABLA */}
      <div className="table-container">
        <table className="w-full min-w-full text-left border-collapse table-auto">
          <thead>
            <tr className="table-header-row">
              <th className="py-3 px-2.5 sm:px-4 w-36">
                <button
                  type="button"
                  onClick={() => alternarOrden('fecha')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950 transition cursor-pointer select-none"
                  title="Ordenar por fecha"
                >
                  <span>Fecha</span>
                  <span className="text-[10px] opacity-80">{indicadorOrden('fecha')}</span>
                </button>
              </th>
              <th className="py-3 px-2.5 sm:px-4">
                <button
                  type="button"
                  onClick={() => alternarOrden('nombre')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-950 transition cursor-pointer select-none"
                  title="Ordenar por nombre (A-Z / Z-A)"
                >
                  <span>Persona</span>
                  <span className="text-[10px] opacity-80">{indicadorOrden('nombre')}</span>
                </button>
              </th>
              <th className="py-3 px-2.5 sm:px-4 text-right w-28 sm:w-36">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
            {paginados.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center py-12 text-slate-400 font-medium bg-slate-50/20">
                  No se encontraron registros de asistencia con los filtros seleccionados.
                </td>
              </tr>
            ) : (
              paginados.map((item) => {
                const fechas = formatearFechaLegible(item.fecha);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="table-cell-body text-slate-600 font-medium whitespace-nowrap capitalize">
                      <span className="md:hidden">{fechas.corto}</span>
                      <span className="hidden md:inline">{fechas.largo}</span>
                    </td>

                    <td className="table-cell-body text-slate-800 font-bold">
                      <div className="min-w-0 max-w-[140px] sm:max-w-xs truncate" title={item.personas?.nombre || 'Sin nombre'}>
                        {item.personas?.nombre || 'Sin nombre'}
                      </div>
                    </td>
                    
                    <td className="table-cell-body text-right">
                      <div className="flex items-center justify-end gap-1.5 sm:gap-2">
                        <button 
                          onClick={() => setEditando(item)}
                          title="Editar"
                          className="btn-table-action-blue"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span className="hidden sm:inline ml-1 text-[10px] font-black uppercase">Editar</span>
                        </button>

                        <button 
                          onClick={() => setEliminando(item)} 
                          title="Eliminar"
                          className="btn-table-action-red"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          <span className="hidden sm:inline ml-1 text-[10px] font-black uppercase">Eliminar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINACIÓN */}
      <div className="flex justify-between items-center gap-4 pt-2">
        <button 
          disabled={pagina === 1} 
          onClick={() => setPagina(pagina - 1)} 
          className="btn-pagination"
        >
          Anterior
        </button>

        <span className="text-xs font-bold text-slate-400">Pág {pagina} de {totalPaginas}</span>

        <button 
          disabled={pagina >= totalPaginas} 
          onClick={() => setPagina(pagina + 1)} 
          className="btn-pagination"
        >
          Siguiente
        </button>
      </div>

      {/* MODALES */}
      {editando && (
        <ModalEditarAsistencia 
          asistencia={editando} 
          onClose={() => setEditando(null)} 
          onGuardado={() => {
            setEditando(null);
            cargarDatos();
          }} 
        />
      )}

      {eliminando && (
        <ModalEliminarAsistencia 
          asistencia={eliminando} 
          onClose={() => setEliminando(null)} 
          onConfirmado={() => {
            setEliminando(null);
            cargarDatos();
          }} 
        />
      )}
    </div>
  );
}