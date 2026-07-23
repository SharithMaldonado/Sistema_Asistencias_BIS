import React, { useState } from 'react';
import { supabase } from '../../../lib/supabase';

interface NuevoRegistroModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (nombre: string) => void;
}

export default function NuevoRegistroModal({ isOpen, onClose, onSuccess }: NuevoRegistroModalProps) {
  const [nombre, setNombre] = useState('');
  const [celular, setCelular] = useState('');
  const [referencia, setReferencia] = useState('');
  // Mantenemos el formato YYYY-MM-DD predeterminado a hoy
  const [fechaRegistro, setFechaRegistro] = useState(new Date().toISOString().split('T')[0]);
  const [guardando, setGuardando] = useState(false);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    setGuardando(true);
    try {
      const { data: nuevaPersona, error: errPersona } = await supabase
        .from('personas')
        .insert([{ 
          nombre: nombre.trim().toUpperCase(), 
          celular: celular.trim(), 
          referencia_invitado: referencia.trim() 
        }])
        .select().single();

      if (errPersona) throw errPersona;

      await supabase.from('asistencias').insert([{ persona_id: nuevaPersona.id, fecha: fechaRegistro }]);

      onSuccess(nuevaPersona.nombre);
      onClose();
    } catch (error) {
      alert('Error al guardar.');
    } finally {
      setGuardando(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-xl font-bold text-slate-900 uppercase tracking-tight ">✨ Registro Rápido</h3>
        
        <form onSubmit={handleGuardar} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase">Nombre *</label>
            <input 
              required 
              className="w-full mt-1 p-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400" 
              value={nombre} 
              onChange={(e) => setNombre(e.target.value)} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Celular</label>
              <input 
                className="w-full mt-1 p-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400" 
                value={celular} 
                onChange={(e) => setCelular(e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Fecha</label>
              <input 
                type="date" 
                required 
                className="w-full mt-1 p-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400"
                value={fechaRegistro} 
                onChange={(e) => setFechaRegistro(e.target.value)} 
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase">Referencia</label>
            <input 
              className="w-full mt-1 p-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400" 
              value={referencia} 
              onChange={(e) => setReferencia(e.target.value)} 
            />
          </div>

          <div className="flex gap-3 mt-6">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={guardando} 
              className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 disabled:opacity-50 transition"
            >
              {guardando ? 'Guardando...' : 'Confirmar Registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}