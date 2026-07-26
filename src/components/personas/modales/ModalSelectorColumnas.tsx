// src/components/personas/modales/ModalSelectorColumnas.tsx

import { createPortal } from 'react-dom';
import { IconColumns } from '../../common/Icons';

interface ModalSelectorColumnasProps {
  visibles: Record<string, boolean>;
  onToggle: (col: string) => void;
  onClose: () => void;
}

const OPCIONES = [
  { key: 'estado', label: 'Estado' },
  { key: 'genero', label: 'Género' },
  { key: 'celular', label: 'Celular' },
  { key: 'referencia', label: 'Referencia' },
  { key: 'mes', label: 'Asist. Mes' },
  { key: 'anio', label: 'Asist. Año' },
  { key: 'ultima', label: 'Última Asistencia' }
];

export function ModalSelectorColumnas({ visibles, onToggle, onClose }: ModalSelectorColumnasProps) {
  return createPortal(
    <div className="modal-overlay">
      <div className="modal-container-xs">
        
        {/* Encabezado */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg">
              <IconColumns className="w-3.5 h-3.5" />
            </span>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight">Mostrar Columnas</h3>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="btn-close-modal"
          >
            ✕
          </button>
        </div>

        {/* Lista de opciones */}
        <div className="space-y-1">
          {OPCIONES.map((col) => (
            <label 
              key={col.key} 
              className="form-checkbox-row"
            >
              <span className="font-semibold text-slate-700 text-xs">{col.label}</span>
              <input
                type="checkbox"
                checked={!!visibles[col.key]}
                onChange={() => onToggle(col.key)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
              />
            </label>
          ))}
        </div>

        {/* Acciones */}
        <div className="pt-2 border-t border-slate-100">
          <button 
            type="button" 
            onClick={onClose} 
            className="btn-primary w-full"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}