export interface AsistenciaRegistro {
  id: string;
  fecha: string;
  personas: {
    nombre: string;
  } | null;
}

export interface FiltroFecha {
  dia: string;
  mes: string;
  anio: string;
}