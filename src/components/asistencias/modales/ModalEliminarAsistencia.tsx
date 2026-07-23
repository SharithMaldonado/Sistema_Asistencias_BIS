import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';

interface Props {
  asistencia: { id: string; fecha: string; personas?: { nombre: string } };
  onClose: () => void;
  onConfirmado: () => void;
}

export default function ModalEliminarAsistencia({ asistencia, onClose, onConfirmado }: Props) {
  const eliminar = async () => {
    const { error } = await supabase.from('asistencias').delete().eq('id', asistencia.id);
    if (error) alert("Error: " + error.message);
    else onConfirmado();
  };

  return createPortal(
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 9999 }} >
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-4">
        <h3 className="text-[12px] font-bold text-slate-900 uppercase tracking-wider">¿Eliminar registro?</h3>
        <p className="text-xs text-slate-500 font-medium">
          Estás a punto de borrar una asistencia de <strong className="text-slate-700">{asistencia.personas?.nombre || 'esta persona'}</strong>.
        </p>
        <div className="flex gap-2 justify-end pt-4">
          <button onClick={onClose} className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer">Cancelar</button>
          <button onClick={eliminar} className="px-4 py-2 text-xs font-bold bg-red-600 text-white rounded-lg">Confirmar Eliminar</button>
        </div>
      </div>
    </div>,
    document.body
  );
}