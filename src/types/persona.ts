// src/types/persona.ts
import { Asistencia } from '../utils/asistenciaUtils';

export interface Persona {
  id: string;
  nombre: string;
  celular?: string | null;
  referencia_invitado?: string | null;
  parentesco?: string | null;
  tipo_referencia?: 'miembro' | 'visita' | null;
  genero?: string | null;
  observaciones?: string | null;
  celular_confirmado_en?: string | null;
  bautizado?: boolean;
  asistencias?: Asistencia[];
}

export interface PerfilPersonaProps {
  persona: Persona;
  onVolver: () => void;
  onActualizar: () => void;
  onEliminado: () => void;
  setPersonaSeleccionada: (p: Persona) => void;
}