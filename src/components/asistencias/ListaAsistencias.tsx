import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import ModalEliminarAsistencia from './modales/ModalEliminarAsistencia';
import ModalEditarAsistencia from './modales/ModalEditarAsistencia';
import * as XLSX from 'xlsx';

export default function ListaAsistencias() {
  const [asistencias, setAsistencias] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState<any | null>(null);
  const [eliminando, setEliminando] = useState<any | null>(null);
  
  // Estados de paginación
  const [pagina, setPagina] = useState(1);
  const itemsPorPagina = 10;

  const [fechaFiltro, setFechaFiltro] = useState({ 
    dia: '', 
    mes: '', 
    anio: new Date().getFullYear().toString() 
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  // Cada vez que cambie la búsqueda o los filtros, regresamos a la página 1
  useEffect(() => {
    setPagina(1);
  }, [busqueda, fechaFiltro]);

  const cargarDatos = async () => {
    const { data, error } = await supabase
        .from('asistencias')
        .select(`id, fecha, personas (nombre)`)
        .order('fecha', { ascending: false });
    
    if (error) console.error("Error al cargar:", error);
    else setAsistencias(data || []);
  };

  const formatearFechaLegible = (fechaStr: string) => {
    if (!fechaStr) return '';
    const [anio, mes, dia] = fechaStr.split('-').map(Number);
    const fecha = new Date(anio, mes - 1, dia);
    
    const formato = new Intl.DateTimeFormat('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    
    return formato.format(fecha);
  };

  const datosFiltrados = asistencias.filter((item) => {
    const nombreMatch = item.personas?.nombre?.toLowerCase().includes(busqueda.toLowerCase());
    const [anio, mes, dia] = item.fecha.split('-');
    const anioMatch = fechaFiltro.anio ? anio === fechaFiltro.anio : true;
    const mesMatch = fechaFiltro.mes ? mes === fechaFiltro.mes.padStart(2, '0') : true;
    const diaMatch = fechaFiltro.dia ? dia === fechaFiltro.dia.padStart(2, '0') : true;
    return nombreMatch && anioMatch && mesMatch && diaMatch;
  });

  // Elementos recortados para la página actual
  const paginados = datosFiltrados.slice((pagina - 1) * itemsPorPagina, pagina * itemsPorPagina);

  const descargarComoExcel = async () => {
    try {
      // 1. Mapear datos a formato para Excel
      const datosExcel = datosFiltrados.map(item => ({
        'Nombre Completo': item.personas?.nombre || 'Sin nombre',
        'Fecha de Asistencia': item.fecha
      }));

      // 2. Generar libro de trabajo y buffer de bytes de Excel
      const hoja = XLSX.utils.json_to_sheet(datosExcel);
      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, 'Asistencias');

      // Ajuste de ancho de columnas
      hoja['!cols'] = [{ wch: 30 }, { wch: 18 }];

      // 3. Verificación del entorno Tauri
      if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
        // Importar módulos dinámicamente
        const { save } = await import('@tauri-apps/plugin-dialog');
        const { writeFile } = await import('@tauri-apps/plugin-fs');

        // Abrir diálogo de guardado
        const filePath = await save({
          defaultPath: 'reporte_asistencia.xlsx',
          filters: [
            { name: 'Libro de Excel', extensions: ['xlsx'] }
          ]
        });

        if (filePath) {
          // Generar ArrayBuffer plano
          const excelArrayBuffer = XLSX.write(libro, { bookType: 'xlsx', type: 'array' });
          
          // Convertir a Uint8Array puro requerido por Tauri
          const bytes = new Uint8Array(excelArrayBuffer);
          
          // Guardar archivo binario en el sistema operativo
          await writeFile(filePath, bytes);
        }
      } else {
        // Descarga tradicional desde el navegador
        XLSX.writeFile(libro, 'reporte_asistencia.xlsx');
      }
    } catch (error) {
      console.error("Error al exportar archivo Excel:", error);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm space-y-6 transition-all duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Lista de Asistencia</h2>
        <button 
          onClick={descargarComoExcel}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/10 transition-all duration-200 active:scale-95 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Descargar Reporte
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <input 
          placeholder="Buscar nombre..." 
          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-400 bg-slate-50/50" 
          value={busqueda} 
          onChange={(e) => setBusqueda(e.target.value)} 
        />
        <input 
          type="number" 
          placeholder="Día" 
          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-400 bg-slate-50/50" 
          onChange={(e) => setFechaFiltro({...fechaFiltro, dia: e.target.value})} 
        />
        <input 
          type="number" 
          placeholder="Mes" 
          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-400 bg-slate-50/50" 
          onChange={(e) => setFechaFiltro({...fechaFiltro, mes: e.target.value})} 
        />
        <input 
          type="number" 
          placeholder="Año" 
          defaultValue={fechaFiltro.anio} 
          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-400 bg-slate-50/50" 
          onChange={(e) => setFechaFiltro({...fechaFiltro, anio: e.target.value})} 
        />
      </div>

      <div className="w-full overflow-x-auto rounded-2xl border border-slate-100/80">
        <table className="w-full min-w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/60 select-none">
              <th className="py-3.5 px-4">Fecha</th>
              <th className="py-3.5 px-4">Persona</th>
              <th className="py-3.5 px-4 text-right">Acciones</th>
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
              paginados.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-4 px-4 text-slate-600 font-medium capitalize">{formatearFechaLegible(item.fecha)}</td>
                  <td className="py-4 px-4 text-slate-800 font-bold">{item.personas?.nombre || 'Sin nombre'}</td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setEditando(item)}
                        className="px-3 py-1.5 text-[10px] font-black uppercase text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all cursor-pointer"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => setEliminando(item)} 
                        className="px-3 py-1.5 text-[10px] font-black uppercase text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-all cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Controles de Paginación */}
      <div className="flex justify-center items-center gap-4 pt-2">
        <button 
          disabled={pagina === 1} 
          onClick={() => setPagina(pagina - 1)} 
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
        >
          Anterior
        </button>
        <span className="text-xs font-bold text-slate-400">Pág {pagina}</span>
        <button 
          disabled={paginados.length < itemsPorPagina && (pagina * itemsPorPagina) >= datosFiltrados.length} 
          onClick={() => setPagina(pagina + 1)} 
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
        >
          Siguiente
        </button>
      </div>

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