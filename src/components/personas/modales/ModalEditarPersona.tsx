// src/components/personas/modales/ModalEditarPersona.tsx

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../../lib/supabase';
import { Persona } from '../../../types/persona';
import { IconEdit } from '../../common/Icons';

interface ModalEditarPersonaProps {
  persona: Persona;
  onClose: () => void;
  onGuardado: () => void;
}

export default function ModalEditarPersona({ persona, onClose, onGuardado }: ModalEditarPersonaProps) {
  const [guardandoCambios, setGuardandoCambios] = useState(false);

  // Extrae el nombre omitiendo los prefijos de referencia comunes
  const obtenerNombreLimpio = (ref: string | null | undefined) => {
    if (!ref) return '';
    return ref.replace(/^(Hno\(a\)\.|Hno\.|Vis\.)\s*/i, '').trim();
  };

  // Determina el tipo de referencia si no existe explícitamente en BD
  const obtenerTipoInicial = (): 'miembro' | 'visita' => {
    if (persona.tipo_referencia) return persona.tipo_referencia;
    if (persona.referencia_invitado?.toLowerCase().startsWith('vis.')) return 'visita';
    return 'miembro';
  };

  const [tipoReferencia, setTipoReferencia] = useState<'miembro' | 'visita'>(obtenerTipoInicial());
  const [nombreReferencia, setNombreReferencia] = useState(obtenerNombreLimpio(persona.referencia_invitado));

  const [datosFormulario, setDatosFormulario] = useState({
    nombre: persona.nombre,
    celular: persona.celular || '',
    parentesco: persona.parentesco || '',
    genero: persona.genero || '',
    observaciones: persona.observaciones || ''
  });

  const guardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!datosFormulario.nombre.trim()) return;

    setGuardandoCambios(true);

    // Formatear la referencia anexando el prefijo correspondiente
    let referenciaFinal = nombreReferencia.trim();
    if (referenciaFinal) {
      const prefijo = tipoReferencia === 'miembro' ? 'Hno(a).' : 'Vis.';
      const tienePrefijo = /^(hno\.|hno\(a\)\.|vis\.)/i.test(referenciaFinal);
      if (!tienePrefijo) {
        referenciaFinal = `${prefijo} ${referenciaFinal}`;
      }
    }

    const { error } = await supabase
      .from('personas')
      .update({
        nombre: datosFormulario.nombre.trim(),
        celular: datosFormulario.celular.trim() || null,
        referencia_invitado: referenciaFinal || null,
        parentesco: datosFormulario.parentesco.trim() || null,
        tipo_referencia: tipoReferencia,
        genero: datosFormulario.genero || null,
        observaciones: datosFormulario.observaciones.trim() || null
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
    <div className="modal-overlay">
      <div className="modal-container-sm">
        
        {/* Encabezado */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg">
              <IconEdit className="w-3.5 h-3.5" />
            </span>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight">Editar Información</h3>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="btn-close-modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={guardarEdicion} className="space-y-3">
          <div>
            <label className="form-label">Nombre *</label>
            <input 
              type="text" 
              required 
              value={datosFormulario.nombre} 
              onChange={(e) => setDatosFormulario({ ...datosFormulario, nombre: e.target.value })} 
              className="form-input uppercase" 
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="form-label">Género</label>
              <select 
                value={datosFormulario.genero} 
                onChange={(e) => setDatosFormulario({ ...datosFormulario, genero: e.target.value })} 
                className="form-select"
              >
                <option value="">Seleccionar...</option>
                <option value="femenino">Femenino</option>
                <option value="masculino">Masculino</option>
              </select>
            </div>
            <div>
              <label className="form-label">Celular</label>
              <input 
                type="text" 
                value={datosFormulario.celular} 
                onChange={(e) => setDatosFormulario({ ...datosFormulario, celular: e.target.value })} 
                className="form-input" 
              />
            </div>
          </div>

          {/* Sección de referencia y parentesco */}
          <div className="form-section-box">
            <span className="block text-[9px] font-extrabold text-slate-600 uppercase tracking-wider">
              Información de Referencia
            </span>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="form-label-sm">Tipo Referencia</label>
                <select
                  value={tipoReferencia}
                  onChange={(e) => setTipoReferencia(e.target.value as 'miembro' | 'visita')}
                  className="form-select-nested"
                >
                  <option value="miembro">👤 Miembro (Hno(a).)</option>
                  <option value="visita">👥 Visita (Vis.)</option>
                </select>
              </div>

              <div>
                <label className="form-label-sm">Parentesco</label>
                <input 
                  type="text"
                  placeholder="Ej: Esposo, Madre"
                  value={datosFormulario.parentesco} 
                  onChange={(e) => setDatosFormulario({ ...datosFormulario, parentesco: e.target.value.toUpperCase() })} 
                  className="form-input-nested uppercase" 
                />
              </div>
            </div>

            <div>
              <label className="form-label-sm">Nombre de Referencia</label>
              <input 
                type="text" 
                placeholder={tipoReferencia === 'miembro' ? 'Ej: Armando Maldonado' : 'Ej: Dianiris Adarraga'}
                value={nombreReferencia} 
                onChange={(e) => setNombreReferencia(e.target.value.toUpperCase())} 
                className="form-input-nested uppercase" 
              />
            </div>
          </div>

          <div>
            <label className="form-label">Observaciones</label>
            <textarea 
              value={datosFormulario.observaciones} 
              onChange={(e) => setDatosFormulario({ ...datosFormulario, observaciones: e.target.value })} 
              className="form-input min-h-[50px] resize-none" 
              placeholder="Notas adicionales..." 
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={guardandoCambios} 
              className="btn-primary"
            >
              {guardandoCambios ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}