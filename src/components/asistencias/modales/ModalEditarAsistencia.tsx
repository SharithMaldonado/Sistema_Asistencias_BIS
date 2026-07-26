// src/components/asistencias/modales/ModalEditarAsistencia.tsx

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';
import { AsistenciaRegistro } from '../../../types/asistencia';
import { IconEdit } from '../../common/Icons';

interface Props {
  asistencia: AsistenciaRegistro;
  onClose: () => void;
  onGuardado: () => void;
}

export default function ModalEditarAsistencia({ asistencia, onClose, onGuardado }: Props) {
  const [fecha, setFecha] = useState(asistencia.fecha);
  const [guardando, setGuardando] = useState(false);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const { error } = await supabase.from('asistencias').update({ fecha }).eq('id', asistencia.id);
    
    if (error) {
      alert("Error: " + error.message);
    } else {
      onGuardado();
    }
    setGuardando(false);
  };

  return createPortal(
    <div className="modal-overlay">
      <div className="modal-container-sm animate-fade-in relative">
        
        {/* ENCABEZADO CON ÍCONO DE EDICIÓN */}
        <div className="flex items-start justify-between pb-1">
          <div className="flex items-center gap-2.5">
            <div className="icon-box-blue w-8 h-8 rounded-lg">
              <IconEdit className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Editar Fecha
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                Asistencia de: <strong className="text-slate-700">{asistencia.personas?.nombre || 'Persona'}</strong>
              </p>
            </div>
          </div>

          <button 
            type="button" 
            onClick={onClose} 
            className="btn-close-modal" 
            title="Cerrar"
          >
            ✕
          </button>
        </div>

        {/* FORMULARIO */}
        <form onSubmit={guardar} className="space-y-4 pt-2">
          <div>
            <label className="form-label">Nueva Fecha</label>
            <input 
              type="date" 
              required 
              value={fecha} 
              onChange={(e) => setFecha(e.target.value)} 
              className="form-input" 
            />
          </div>

          {/* ACCIONES */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary"
              disabled={guardando}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={guardando} 
              className="btn-primary"
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>

      </div>
    </div>,
    document.body
  );
}