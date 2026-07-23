interface FiltrosPersonasProps {
  busqueda: string;
  setBusqueda: (val: string) => void;
  filtroGenero: string;
  setFiltroGenero: (val: string) => void;
  filtroEstado: string;
  setFiltroEstado: (val: string) => void;
}

export default function FiltrosPersonas({
  busqueda,
  setBusqueda,
  filtroGenero,
  setFiltroGenero,
  filtroEstado,
  setFiltroEstado
}: FiltrosPersonasProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-13 gap-4 mb-6">
      <div className="flex flex-col gap-1.5 md:col-span-7">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-1">Buscador</label>
        <input 
          value={busqueda}
          placeholder="Buscar por nombre, celular, referencia..." 
          className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/30 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition" 
          onChange={(e) => setBusqueda(e.target.value)} 
        />
      </div>
      
      <div className="flex flex-col gap-1.5 md:col-span-3">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-1">Género</label>
        <select 
          value={filtroGenero}
          onChange={(e) => setFiltroGenero(e.target.value)} 
          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/30 outline-none focus:bg-white transition cursor-pointer"
        >
          <option value="">Todos</option>
          <option value="masculino">Masculino</option>
          <option value="femenino">Femenino</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5 md:col-span-3">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-1">Estado</label>
        <select 
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)} 
          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/30 outline-none focus:bg-white transition cursor-pointer"
        >
          <option value="">Todos</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
          <option value="bautizado">Bautizado</option>
        </select>
      </div>
    </div>
  );
}