import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';

interface Props {
  asistencia: { id: string; fecha: string; personas?: { nombre: string } };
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
    if (error) alert("Error: " + error.message);
    else onGuardado();
    setGuardando(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl">
        <div className="space-y-3">
          <h3 className="text-[12px] font-bold text-slate-900 uppercase tracking-wider">Editar Fecha</h3>
          <p className="text-xs text-slate-400 font-medium">Asistencia de: {asistencia.personas?.nombre || 'Persona'}</p>
        </div>
        <form onSubmit={guardar} className="space-y-4 mt-4">
          <div className="space-y-3">
            <input type="date" required value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 transition" />
          </div>
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer">Cancelar</button>
            <button type="submit" disabled={guardando} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-blue-600/10 cursor-pointer">{guardando ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}