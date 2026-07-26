// src/components/personas/HistorialAsistenciasPersona.tsx

import { useState, useMemo } from 'react';

const REGISTROS_POR_PAGINA = 8;

const MESES = [
  { val: '01', label: 'Enero' },
  { val: '02', label: 'Febrero' },
  { val: '03', label: 'Marzo' },
  { val: '04', label: 'Abril' },
  { val: '05', label: 'Mayo' },
  { val: '06', label: 'Junio' },
  { val: '07', label: 'Julio' },
  { val: '08', label: 'Agosto' },
  { val: '09', label: 'Septiembre' },
  { val: '10', label: 'Octubre' },
  { val: '11', label: 'Noviembre' },
  { val: '12', label: 'Diciembre' },
];

interface HistorialAsistenciasProps {
  asistencias?: Array<{ id: string; fecha: string }>;
}

export default function HistorialAsistenciasPersona({ asistencias = [] }: HistorialAsistenciasProps) {
  const [filtroMes, setFiltroMes] = useState<string>('todos');
  const [filtroAnio, setFiltroAnio] = useState<string>('todos');
  const [paginaActual, setPaginaActual] = useState(1);

  const aniosDisponibles = useMemo(() => {
    const aniosSet = new Set<string>();
    asistencias.forEach(a => {
      if (a.fecha) {
        const year = a.fecha.split('-')[0];
        if (year) aniosSet.add(year);
      }
    });
    return Array.from(aniosSet).sort((a, b) => b.localeCompare(a));
  }, [asistencias]);

  const asistenciasFiltradas = useMemo(() => {
    const lista = [...asistencias].sort((a, b) => b.fecha.localeCompare(a.fecha));

    return lista.filter(a => {
      if (!a.fecha) return false;
      const [yearStr, monthStr] = a.fecha.split('-');

      const coincideAnio = filtroAnio === 'todos' || yearStr === filtroAnio;
      const coincideMes = filtroMes === 'todos' || monthStr === filtroMes;

      return coincideAnio && coincideMes;
    });
  }, [asistencias, filtroAnio, filtroMes]);

  const handleMesChange = (val: string) => {
    setFiltroMes(val);
    setPaginaActual(1);
  };

  const handleAnioChange = (val: string) => {
    setFiltroAnio(val);
    setPaginaActual(1);
  };

  const totalPaginas = Math.ceil(asistenciasFiltradas.length / REGISTROS_POR_PAGINA) || 1;
  const asistenciasPaginadas = useMemo(() => {
    const inicio = (paginaActual - 1) * REGISTROS_POR_PAGINA;
    return asistenciasFiltradas.slice(inicio, inicio + REGISTROS_POR_PAGINA);
  }, [asistenciasFiltradas, paginaActual]);

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm space-y-4">
      {/* CABECERA Y FILTROS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h3 className="text-[16px] font-bold text-slate-800 uppercase tracking-tight">Historial de asistencias</h3>
          <span className="badge-blue">
            TOTAL : {asistenciasFiltradas.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filtroMes}
            onChange={(e) => handleMesChange(e.target.value)}
            className="filtro-select min-w-[140px]"
          >
            <option value="todos">MES</option>
            {MESES.map(m => (
              <option key={m.val} value={m.val}>{m.label}</option>
            ))}
          </select>

          <select
            value={filtroAnio}
            onChange={(e) => handleAnioChange(e.target.value)}
            className="filtro-select min-w-[130px]"
          >
            <option value="todos">AÑO</option>
            {aniosDisponibles.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* TABLA DE ASISTENCIAS */}
      <div className="table-container">
        <table className="w-full min-w-full text-left border-collapse">
          <thead>
            <tr className="table-header-row">
              <th className="table-header-cell">Fecha registrada</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
            {asistenciasPaginadas.length === 0 ? (
              <tr>
                <td className="text-center py-12 text-slate-400 font-medium bg-slate-50/20">
                  No hay registros de asistencia para los filtros seleccionados.
                </td>
              </tr>
            ) : (
              asistenciasPaginadas.map((asistencia) => (
                <tr key={asistencia.id} className="hover:bg-slate-50/40 transition">
                  <td className="table-cell-body text-slate-700 font-bold capitalize flex items-center gap-2">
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

      {/* PAGINACIÓN */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-semibold text-slate-400">
            Página {paginaActual} de {totalPaginas}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual(p => Math.max(1, p - 1))}
              className="btn-pagination"
            >
              Anterior
            </button>
            <button
              disabled={paginaActual === totalPaginas}
              onClick={() => setPaginaActual(p => Math.min(totalPaginas, p + 1))}
              className="btn-pagination"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}