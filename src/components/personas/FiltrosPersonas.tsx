// src/components/personas/FiltrosPersonas.tsx

interface FiltrosPersonasProps {
  busqueda: string;
  setBusqueda: (val: string) => void;
  filtroGenero: string;
  setFiltroGenero: (val: string) => void;
  filtroEstado: string;
  setFiltroEstado: (val: string) => void;
  filtroFaltantes: string;
  setFiltroFaltantes: (val: string) => void;
}

export default function FiltrosPersonas({
  busqueda,
  setBusqueda,
  filtroGenero,
  setFiltroGenero,
  filtroEstado,
  setFiltroEstado,
  filtroFaltantes,
  setFiltroFaltantes
}: FiltrosPersonasProps) {
  return (
    <div className="flex flex-col gap-3 mb-6">
      {/* Buscador superior */}
      <input 
        type="text"
        placeholder="Buscar por nombre, celular o referencia..." 
        className="filtro-input"
        value={busqueda} 
        onChange={(e) => setBusqueda(e.target.value)} 
      />

      {/* Selectores de abajo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <select 
          value={filtroGenero}
          onChange={(e) => setFiltroGenero(e.target.value)} 
          className="filtro-select"
        >
          <option value="">Género</option>
          <option value="masculino">Masculino</option>
          <option value="femenino">Femenino</option>
        </select>

        <select 
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)} 
          className="filtro-select"
        >
          <option value="">Estado</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
          <option value="bautizado">Bautizado</option>
        </select>

        <select 
          value={filtroFaltantes} 
          onChange={(e) => setFiltroFaltantes(e.target.value)} 
          className="filtro-select-amber"
        >
          <option value="">Datos Completos / Sin Filtro</option>
          <option value="sin_genero">⚠️ Sin Género</option>
          <option value="sin_celular">⚠️ Sin Celular</option>
          <option value="sin_referencia">⚠️ Sin Referencia</option>
          <option value="sin_celular_ni_referencia">🚨 Sin Celular NI Referencia</option>
        </select>
      </div>
    </div>
  );
}