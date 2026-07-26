// src/components/asistencias/FiltrosAsistencia.tsx

import React from 'react';
import { FiltroFecha } from '../../types/asistencia';

const MESES = [
  { num: '1', nombre: 'Enero' },
  { num: '2', nombre: 'Febrero' },
  { num: '3', nombre: 'Marzo' },
  { num: '4', nombre: 'Abril' },
  { num: '5', nombre: 'Mayo' },
  { num: '6', nombre: 'Junio' },
  { num: '7', nombre: 'Julio' },
  { num: '8', nombre: 'Agosto' },
  { num: '9', nombre: 'Septiembre' },
  { num: '10', nombre: 'Octubre' },
  { num: '11', nombre: 'Noviembre' },
  { num: '12', nombre: 'Diciembre' },
];

interface Props {
  busqueda: string;
  setBusqueda: (val: string) => void;
  fechaFiltro: FiltroFecha;
  setFechaFiltro: React.Dispatch<React.SetStateAction<FiltroFecha>>;
}

export default function FiltrosAsistencia({
  busqueda,
  setBusqueda,
  fechaFiltro,
  setFechaFiltro
}: Props) {
  return (
    <div className="flex flex-col gap-4">
      {/* Buscador global */}
      <input 
        placeholder="Buscar por nombre..." 
        className="filtro-input" 
        value={busqueda} 
        onChange={(e) => setBusqueda(e.target.value)} 
      />

      {/* Día, Mes y Año */}
      <div className="grid grid-cols-3 gap-2">
        <input 
          type="number" 
          placeholder="Día" 
          value={fechaFiltro.dia}
          className="filtro-input-center" 
          onChange={(e) => setFechaFiltro(prev => ({ ...prev, dia: e.target.value }))} 
        />
        
        <select 
          value={fechaFiltro.mes}
          onChange={(e) => setFechaFiltro(prev => ({ ...prev, mes: e.target.value }))}
          className="filtro-select"
        >
          <option value="">Todos los Meses</option>
          {MESES.map((m) => (
            <option key={m.num} value={m.num}>
              {m.nombre}
            </option>
          ))}
        </select>

        <input 
          type="number" 
          placeholder="Año" 
          value={fechaFiltro.anio} 
          className="filtro-input-center" 
          onChange={(e) => setFechaFiltro(prev => ({ ...prev, anio: e.target.value }))} 
        />
      </div>
    </div>
  );
}