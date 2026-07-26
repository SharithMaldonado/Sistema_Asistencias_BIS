// src/components/asistencias/modales/ModalEliminarAsistencia.tsx

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';
import { AsistenciaRegistro } from '../../../types/asistencia'; 
import { IconTrash } from '../../common/Icons';

interface Props {
  asistencia: AsistenciaRegistro;
  onClose: () => void;
  onConfirmado: () => void;
}

export default function ModalEliminarAsistencia({ asistencia, onClose, onConfirmado }: Props) {
  const [eliminando, setEliminando] = useState(false);

  const eliminar = async () => {
    setEliminando(true);
    const { error } = await supabase.from('asistencias').delete().eq('id', asistencia.id);
    
    if (error) {
      alert("Error: " + error.message);
      setEliminando(false);
    } else {
      onConfirmado();
    }
  };

  return createPortal(
    <div className="modal-overlay">
      <div className="modal-container-sm animate-fade-in relative">
        
        {/* ENCABEZADO CON ÍCONO DE ADVERTENCIA / BASURA */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <IconTrash className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                ¿Eliminar registro?
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                Acción irreversible
              </p>
            </div>
          </div>

          <button 
            type="button" 
            onClick={onClose} 
            className="btn-close-modal" 
            title="Cerrar"
            disabled={eliminando}
          >
            ✕
          </button>
        </div>

        {/* ALERTA DE CONFIRMACIÓN */}
        <div className="modal-alert-warning">
          <p className="text-xs text-amber-900 font-medium leading-relaxed">
            Estás a punto de borrar la asistencia de{' '}
            <strong className="font-bold text-amber-950">
              {asistencia.personas?.nombre || 'esta persona'}
            </strong>{' '}
            registrada el día{' '}
            <span className="font-semibold text-slate-700">{asistencia.fecha}</span>.
          </p>
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
          <button 
            type="button"
            onClick={onClose} 
            className="btn-secondary"
            disabled={eliminando}
          >
            Cancelar
          </button>
          <button 
            type="button"
            onClick={eliminar} 
            disabled={eliminando}
            className="btn-danger"
          >
            {eliminando ? 'Eliminando...' : 'Confirmar Eliminar'}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}