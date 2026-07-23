import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';

interface Persona {
  id: string;
  nombre: string;
  celular: string | null;
  referencia_invitado: string | null;
  genero: string | null;       // Nuevo
  observaciones: string | null; // Nuevo
}

interface ModalEditarPersonaProps {
  persona: Persona;
  onClose: () => void;
  onGuardado: () => void;
}

export default function ModalEditarPersona({ persona, onClose, onGuardado }: ModalEditarPersonaProps) {
  const [guardandoCambios, setGuardandoCambios] = useState(false);
  const [datosFormulario, setDatosFormulario] = useState({
    nombre: persona.nombre,
    celular: persona.celular || '',
    referencia_invitado: persona.referencia_invitado || '',
    genero: persona.genero || '',     // Inicializado
    observaciones: persona.observaciones || '' // Inicializado
  });

  const guardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!datosFormulario.nombre.trim()) return;

    setGuardandoCambios(true);
    const { error } = await supabase
      .from('personas')
      .update({
        nombre: datosFormulario.nombre.trim(),
        celular: datosFormulario.celular.trim() || null,
        referencia_invitado: datosFormulario.referencia_invitado.trim() || null,
        genero: datosFormulario.genero || null,         // Guardado
        observaciones: datosFormulario.observaciones.trim() || null // Guardado
      })
      .eq('id', persona.id);

    if (error) {
      console.error('Error al actualizar datos:', error);
      alert('Hubo un error al guardar los cambios.');
    } else {
      onGuardado();
    }
    setGuardandoCambios(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-xl p-6 shadow-xl">
        
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="text-[16px] font-bold text-slate-900 uppercase tracking-tight">Modificar Información</h3>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition font-bold cursor-pointer">✕</button>
        </div>

        <form onSubmit={guardarEdicion} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">Nombre Completo</label>
            <input type="text" required value={datosFormulario.nombre} onChange={(e) => setDatosFormulario({...datosFormulario, nombre: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 uppercase transition" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">Género</label>
              <select value={datosFormulario.genero} onChange={(e) => setDatosFormulario({...datosFormulario, genero: e.target.value})} className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 transition">
                <option value="">Seleccionar...</option>
                <option value="femenino">Femenino</option>
                <option value="masculino">Masculino</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">Celular</label>
              <input type="text" value={datosFormulario.celular} onChange={(e) => setDatosFormulario({...datosFormulario, celular: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 transition" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">Invitado Por</label>
            <input type="text" value={datosFormulario.referencia_invitado} onChange={(e) => setDatosFormulario({...datosFormulario, referencia_invitado: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 uppercase transition" />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">Observaciones</label>
            <textarea value={datosFormulario.observaciones} onChange={(e) => setDatosFormulario({...datosFormulario, observaciones: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 transition min-height: 80px" placeholder="Notas adicionales..." />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer">Cancelar</button>
            <button type="submit" disabled={guardandoCambios} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-xs rounded-xl transition shadow-md cursor-pointer">
              {guardandoCambios ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}