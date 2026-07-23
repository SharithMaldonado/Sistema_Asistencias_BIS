import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';

interface Props {
  id: string;
  nombrePersona: string;
  onClose: () => void;
  onConfirmado: () => void;
}

export default function ModalEliminarPersona({ id, nombrePersona, onClose, onConfirmado }: Props) {
  const [cargando, setCargando] = useState(true);
  const [totalAsistencias, setTotalAsistencias] = useState(0);

  // Al abrir el modal, verificamos si existen asistencias asociadas
  useEffect(() => {
    const verificarAsistencias = async () => {
      setCargando(true);
      const { count, error } = await supabase
        .from('asistencias')
        .select('*', { count: 'exact', head: true })
        .eq('persona_id', id); // O el nombre exacto de la FK, ej: 'id_persona'

      if (!error && count !== null) {
        setTotalAsistencias(count);
      }
      setCargando(false);
    };

    verificarAsistencias();
  }, [id]);

  const eliminar = async () => {
    // Protección extra antes de enviar la petición
    if (totalAsistencias > 0) return;

    const { error } = await supabase
      .from('personas')
      .delete()
      .eq('id', id);

    if (error) {
      alert("Error al eliminar persona: " + error.message);
    } else {
      onConfirmado();
    }
  };

  return createPortal(
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 9999 }}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-4">
        <h3 className="text-[12px] font-bold text-slate-900 uppercase tracking-wider">
          ¿Eliminar miembro?
        </h3>

        {cargando ? (
          <p className="text-xs text-slate-400 font-medium py-4 text-center">
            Verificando historial de asistencias...
          </p>
        ) : totalAsistencias > 0 ? (
          /* ADVERTENCIA DE BLOQUEO */
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-800">
              <span>⚠️ Acción no permitida</span>
            </div>
            <p className="leading-relaxed">
              No se puede eliminar a <strong className="uppercase">{nombrePersona}</strong> porque tiene{' '}
              <strong>{totalAsistencias} asistencia(s)</strong> registrada(s).
            </p>
            <p className="text-[11px] text-amber-700">
              Primero debes eliminar sus registros de asistencia.
            </p>
          </div>
        ) : (
          /* CONFIRMACIÓN NORMAL SI NO TIENE ASISTENCIAS */
          <p className="text-xs text-slate-500">
            Estás a punto de borrar a <strong className="text-slate-700 uppercase">{nombrePersona}</strong>. Esta persona no tiene asistencias asociadas.
          </p>
        )}

        <div className="flex gap-2 justify-end pt-2">
          <button 
            onClick={onClose} 
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer"
          >
            {totalAsistencias > 0 ? 'Entendido / Cerrar' : 'Cancelar'}
          </button>
          
          {/* SE DESHABILITA O OCULTA EL BOTÓN DE ELIMINAR SI TIENE ASISTENCIAS */}
          {!cargando && totalAsistencias === 0 && (
            <button 
              onClick={eliminar} 
              className="px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl transition cursor-pointer"
            >
              Confirmar Eliminar
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}