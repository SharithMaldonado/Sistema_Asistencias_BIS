// src/components/asistencias/ModuloEntrada/NuevoRegistroModal.tsx

import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface NuevoRegistroModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (nombre: string) => void;
}

export default function NuevoRegistroModal({ isOpen, onClose, onSuccess }: NuevoRegistroModalProps) {
  const [nombre, setNombre] = useState('');
  const [celular, setCelular] = useState('');
  
  // Estados para manejo de referencia
  const [tipoReferencia, setTipoReferencia] = useState<'miembro' | 'visita'>('miembro');
  const [parentesco, setParentesco] = useState('');
  const [nombreReferencia, setNombreReferencia] = useState('');

  const [fechaRegistro, setFechaRegistro] = useState(new Date().toISOString().split('T')[0]);
  const [guardando, setGuardando] = useState(false);

  // Función para resetear todos los campos del formulario
  const limpiarFormulario = () => {
    setNombre('');
    setCelular('');
    setTipoReferencia('miembro');
    setParentesco('');
    setNombreReferencia('');
    setFechaRegistro(new Date().toISOString().split('T')[0]);
  };

  // Cada vez que el modal se abre, limpiamos el formulario
  useEffect(() => {
    if (isOpen) {
      limpiarFormulario();
    }
  }, [isOpen]);

  const handleCerrar = () => {
    limpiarFormulario();
    onClose();
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    setGuardando(true);
    try {
      // Formatear el nombre de la referencia según el tipo
      let referenciaFinal = nombreReferencia.trim();
      if (referenciaFinal) {
        const prefijo = tipoReferencia === 'miembro' ? 'Hno(a).' : 'Vis.';
        // Evitar duplicar el prefijo si el usuario ya lo escribió
        if (
          !referenciaFinal.toLowerCase().startsWith('hno.') && 
          !referenciaFinal.toLowerCase().startsWith('hno(a).') && 
          !referenciaFinal.toLowerCase().startsWith('vis.')
        ) {
          referenciaFinal = `${prefijo} ${referenciaFinal}`;
        }
      }

      const { data: nuevaPersona, error: errPersona } = await supabase
        .from('personas')
        .insert([{ 
          nombre: nombre.trim().toUpperCase(), 
          celular: celular.trim(), 
          celular_confirmado_en: celular.trim() ? fechaRegistro : null,
          referencia_invitado: referenciaFinal || null,
          parentesco: parentesco.trim() || null,
          tipo_referencia: tipoReferencia
        }])
        .select().single();

      if (errPersona) throw errPersona;

      await supabase.from('asistencias').insert([{ persona_id: nuevaPersona.id, fecha: fechaRegistro }]);

      onSuccess(nuevaPersona.nombre);
      handleCerrar();
    } catch (error) {
      alert('Error al guardar.');
    } finally {
      setGuardando(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      {/* CAMBIO AQUÍ: Se usó 'modal-container-sm' en lugar de clases manuales sueltas */}
      <div className="modal-container-md">
        
        {/* ENCABEZADO */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </span>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight">Registro Rápido</h3>
          </div>
          <button 
            type="button" 
            onClick={handleCerrar} 
            className="w-6 h-6 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full font-bold text-xs transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* FORMULARIO */}
        <form onSubmit={handleGuardar} className="space-y-3">
          <div>
            <label className="form-label">Nombre Completo *</label>
            <input 
              required 
              type="text"
              className="filtro-input w-full uppercase" 
              value={nombre} 
              onChange={(e) => setNombre(e.target.value)} 
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="form-label">Celular</label>
              <input 
                type="text"
                className="filtro-input w-full" 
                value={celular} 
                onChange={(e) => setCelular(e.target.value)} 
              />
            </div>
            <div>
              <label className="form-label">Fecha</label>
              <input 
                type="date" 
                required 
                className="filtro-input w-full"
                value={fechaRegistro} 
                onChange={(e) => setFechaRegistro(e.target.value)} 
              />
            </div>
          </div>

          {/* SECCIÓN DE REFERENCIA Y PARENTESCO */}
          <div className="form-section-box">
            <span className="block text-[9px] font-extrabold text-slate-600 uppercase tracking-wider">Información de Referencia</span>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] font-bold text-slate-600 uppercase mb-1">Tipo Referencia</label>
                <select
                  value={tipoReferencia}
                  onChange={(e) => setTipoReferencia(e.target.value as 'miembro' | 'visita')}
                  className="filtro-select w-full !bg-white truncate"
                >
                  <option value="miembro">MIEMBRO - HNO(A)</option>
                  <option value="visita">VISITA - VIS</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-600 uppercase mb-1">Parentesco</label>
                <input 
                  type="text"
                  placeholder="Ej: Esposo, Madre"
                  className="filtro-input w-full !bg-white uppercase" 
                  value={parentesco} 
                  onChange={(e) => setParentesco(e.target.value.toUpperCase())} 
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-600 uppercase mb-1">Nombre de Referencia</label>
              <input 
                type="text"
                placeholder=""
                className="filtro-input w-full !bg-white uppercase" 
                value={nombreReferencia} 
                onChange={(e) => setNombreReferencia(e.target.value.toUpperCase())} 
              />
            </div>
          </div>

          {/* PIE Y BOTONES DE ACCIÓN */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button 
              type="button" 
              onClick={handleCerrar}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={guardando} 
              className="btn-primary"
            >
              {guardando ? 'Guardando...' : 'Confirmar Registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}