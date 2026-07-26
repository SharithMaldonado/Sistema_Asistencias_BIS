// src/hooks/useFiltrosPersonas.ts

import { useState, useMemo } from 'react';
import { Persona } from '../types/persona'; // <-- sube a src/types
import { 
  calcularAsistenciasMes, 
  calcularAsistenciasAnio, 
  esActivo 
} from '../utils/asistenciaUtils'; // <-- sube a src/utils

export function useFiltrosPersonas(personas: Persona[]) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroGenero, setFiltroGenero] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroFaltantes, setFiltroFaltantes] = useState('');
  const [orden, setOrden] = useState<{ col: string; asc: boolean }>({ col: 'nombre', asc: true });
  const [pagina, setPagina] = useState(1);

  const alternarOrden = (columna: string) => {
    setOrden(prev => ({ col: columna, asc: prev.col === columna ? !prev.asc : true }));
  };

  const datosProcesados = useMemo(() => {
    let filtrados = personas.filter(p => {
      const query = busqueda.toLowerCase().trim();
      let matchBusqueda = true;
      if (query) {
        const palabras = query.split(/\s+/);
        const textoCompleto = `${p.nombre || ''} ${p.celular || ''} ${p.referencia_invitado || ''}`.toLowerCase();
        matchBusqueda = palabras.every(palabra => textoCompleto.includes(palabra));
      }

      const matchGenero = !filtroGenero || p.genero === filtroGenero;
      
      const asistencias = p.asistencias || [];
      let matchEstado = true;
      if (filtroEstado === 'bautizado') matchEstado = !!p.bautizado;
      else if (filtroEstado === 'activo') matchEstado = !p.bautizado && esActivo(asistencias);
      else if (filtroEstado === 'inactivo') matchEstado = !p.bautizado && !esActivo(asistencias);

      let matchFaltantes = true;
      const sinCelular = !p.celular?.trim();
      const sinReferencia = !p.referencia_invitado?.trim();
      const sinGenero = !p.genero?.trim();

      if (filtroFaltantes === 'sin_genero') matchFaltantes = sinGenero;
      else if (filtroFaltantes === 'sin_celular') matchFaltantes = sinCelular;
      else if (filtroFaltantes === 'sin_referencia') matchFaltantes = sinReferencia;
      else if (filtroFaltantes === 'sin_celular_ni_referencia') matchFaltantes = sinCelular && sinReferencia;

      return matchBusqueda && matchGenero && matchEstado && matchFaltantes;
    });

    filtrados.sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      const asisA = a.asistencias || [];
      const asisB = b.asistencias || [];

      if (orden.col === 'mes') {
        valA = calcularAsistenciasMes(asisA);
        valB = calcularAsistenciasMes(asisB);
      } else if (orden.col === 'anio') {
        valA = calcularAsistenciasAnio(asisA);
        valB = calcularAsistenciasAnio(asisB);
      } else if (orden.col === 'ultima') {
        const ultA = [...asisA].sort((x, y) => y.fecha.localeCompare(x.fecha))[0];
        const ultB = [...asisB].sort((x, y) => y.fecha.localeCompare(x.fecha))[0];
        valA = ultA ? ultA.fecha : '';
        valB = ultB ? ultB.fecha : '';
      } else if (orden.col === 'estado') {
        valA = a.bautizado ? 2 : (esActivo(asisA) ? 1 : 0);
        valB = b.bautizado ? 2 : (esActivo(asisB) ? 1 : 0);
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
  }, [personas, busqueda, filtroGenero, filtroEstado, filtroFaltantes, orden]);

  return {
    busqueda, setBusqueda,
    filtroGenero, setFiltroGenero,
    filtroEstado, setFiltroEstado,
    filtroFaltantes, setFiltroFaltantes,
    orden, alternarOrden,
    pagina, setPagina,
    datosProcesados
  };
}