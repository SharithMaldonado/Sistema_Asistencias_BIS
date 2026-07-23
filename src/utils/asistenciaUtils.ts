export interface Asistencia {
  id: string;
  fecha: string;
}

export const calcularAsistenciasMes = (asistenciasList: Asistencia[] = []) => {
  const ahora = new Date();
  const mesActual = ahora.getMonth();
  const anioActual = ahora.getFullYear();

  return asistenciasList.filter(asis => {
    const f = new Date(asis.fecha + 'T00:00:00');
    return f.getMonth() === mesActual && f.getFullYear() === anioActual;
  }).length;
};

export const calcularAsistenciasAnio = (asistenciasList: Asistencia[] = []) => {
  const ahora = new Date();
  const anioActual = ahora.getFullYear();

  return asistenciasList.filter(asis => {
    const f = new Date(asis.fecha + 'T00:00:00');
    return f.getFullYear() === anioActual;
  }).length;
};

export const obtenerUltimaAsistencia = (asistenciasList: Asistencia[] = []) => {
  if (asistenciasList.length === 0) return 'Ninguna';
  const ordenadas = [...asistenciasList].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const fecha = new Date(ordenadas[0].fecha + 'T00:00:00');
  return fecha.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

export const esActivo = (asistenciasList: Asistencia[] = []) => {
  if (asistenciasList.length === 0) return false;
  const ordenadas = [...asistenciasList].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const ultimaFecha = new Date(ordenadas[0].fecha + 'T00:00:00').getTime();
  const ahora = new Date().getTime();
  const diferenciaDias = (ahora - ultimaFecha) / (1000 * 3600 * 24);
  return diferenciaDias <= 30;
};