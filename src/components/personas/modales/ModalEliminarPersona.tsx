// src/components/personas/modales/ModalEliminarPersona.tsx

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';
import { IconTrash } from '../../common/Icons';

interface ModalEliminarPersonaProps {
  id: string;
  nombrePersona: string;
  onClose: () => void;
  onConfirmado: () => void;
}

export default function ModalEliminarPersona({ 
  id, 
  nombrePersona, 
  onClose, 
  onConfirmado 
}: ModalEliminarPersonaProps) {
  const [cargando, setCargando] = useState(true);
  const [eliminando, setEliminando] = useState(false);
  const [totalAsistencias, setTotalAsistencias] = useState(0);

  useEffect(() => {
    const verificarAsistencias = async () => {
      setCargando(true);
      const { count, error } = await supabase
        .from('asistencias')
        .select('*', { count: 'exact', head: true })
        .eq('persona_id', id);

      if (!error && count !== null) {
        setTotalAsistencias(count);
      }
      setCargando(false);
    };

    verificarAsistencias();
  }, [id]);

  const ejecutarEliminacion = async () => {
    if (totalAsistencias > 0) return;

    setEliminando(true);
    const { error } = await supabase
      .from('personas')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error al eliminar persona:', error);
      alert('Hubo un error al intentar eliminar la persona.');
      setEliminando(false);
    } else {
      onConfirmado();
    }
  };

  return createPortal(
    <div className="modal-overlay">
      <div className="modal-container-sm">
        
        {/* Encabezado */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 flex items-center justify-center rounded-lg ${
              totalAsistencias > 0 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
            }`}>
              <IconTrash className="w-3.5 h-3.5" />
            </span>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight">
              ¿Eliminar Persona?
            </h3>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="btn-close-modal"
          >
            ✕
          </button>
        </div>

        {/* Contenido dinámico */}
        {cargando ? (
          <div className="modal-loading-state">
            <div className="w-5 h-5 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-medium">Verificando historial de asistencias...</p>
          </div>
        ) : totalAsistencias > 0 ? (
          /* Advertencia por asistencias asociadas */
          <div className="modal-alert-warning">
            <div className="flex items-center gap-1.5 text-amber-800 font-bold">
              <span>⚠️</span>
              <span>Acción no permitida</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              No es posible eliminar a <strong className="text-slate-800 uppercase">{nombrePersona}</strong> 
              porque cuenta con <strong className="text-amber-800">{totalAsistencias} asistencia(s)</strong> 
              registrada(s).
            </p>
            <p className="text-[10px] text-slate-400 font-medium pt-1 border-t border-amber-100">
              Para eliminar este registro, primero elimina sus asistencias asociadas.
            </p>
          </div>
        ) : (
          /* Confirmación de borrado */
          <div className="modal-alert-info">
            <p className="text-xs text-slate-600 leading-relaxed">
              Estás a punto de eliminar permanentemente a 
              <strong className="text-slate-800 uppercase">{nombrePersona}</strong>.
            </p>
            <p className="text-[10px] text-slate-400">Esta acción no se puede deshacer.</p>
          </div>
        )}

        {/* Acciones */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button 
            type="button" 
            onClick={onClose} 
            disabled={eliminando}
            className="btn-secondary"
          >
            {totalAsistencias > 0 ? 'Entendido' : 'Cancelar'}
          </button>

          {!cargando && totalAsistencias === 0 && (
            <button 
              type="button" 
              onClick={ejecutarEliminacion} 
              disabled={eliminando}
              className="btn-danger"
            >
              {eliminando ? 'Eliminando...' : 'Confirmar Eliminar'}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}