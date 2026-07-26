// src/components/layout/Sidebar.tsx

import { 
  IconEntrada, 
  IconMetricas, 
  IconVisitas, 
  IconAsistenciaCheck, 
  IconMenuToggle 
} from '../common/Icons';

interface SidebarProps {
  pestana: string;
  setPestana: (pestana: string) => void;
  asistenciasHoy?: number;
  asistenciasDomingoAnterior?: number;
  sidebarAbierto: boolean;
  setSidebarAbierto: (abierto: boolean) => void;
}

const ITEMS_NAVEGACION = [
  {
    id: 'entrada',
    label: 'Control de Entrada',
    icon: <IconEntrada className="w-5 h-5 shrink-0" />
  },
  {
    id: 'metricas',
    label: 'Métricas y Alertas',
    icon: <IconMetricas className="w-5 h-5 shrink-0" />
  },
  {
    id: 'personas',
    label: 'Visitas',
    separadorAntes: true,
    icon: <IconVisitas className="w-5 h-5 shrink-0" />
  },
  {
    id: 'asistencia',
    label: 'Asistencia',
    icon: <IconAsistenciaCheck className="w-5 h-5 shrink-0" />
  }
];

export default function Sidebar({ 
  pestana, 
  setPestana, 
  asistenciasHoy = 0, 
  asistenciasDomingoAnterior = 0,
  sidebarAbierto,
  setSidebarAbierto
}: SidebarProps) {
  
  return (
    <aside className={`sidebar-container ${sidebarAbierto ? 'md:w-64 md:p-4' : 'md:w-20 md:p-3'}`}>
          
      {/* CONTENEDOR SUPERIOR PC: Encabezado y Navegación */}
      <div className="hidden md:flex md:flex-col md:space-y-6 w-full">
        {sidebarAbierto ? (
          <div className="flex items-center justify-between px-1 py-1">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="badge-blue shrink-0">
                BIS
              </div>
              <div className="whitespace-nowrap">
                <h1 className="font-extrabold text-slate-800 tracking-wider text-[14px]">REGISTRO</h1>
                <p className="text-[10px] text-slate-400 font-medium">Amigos / Visitas</p>
              </div>
            </div>

            <button 
              type="button"
              onClick={() => setSidebarAbierto(false)}
              className="btn-icon-ghost"
              title="Colapsar menú"
            >
              <IconMenuToggle />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-1">
            <button 
              type="button"
              onClick={() => setSidebarAbierto(true)}
              className="p-2.5 hover:bg-slate-100 text-slate-500 rounded-2xl transition flex items-center justify-center w-full cursor-pointer"
              title="Expandir menú"
            >
              <IconMenuToggle />
            </button>
            
            <div className="px-2 py-1 bg-slate-100 text-blue-700 font-black text-[10px] rounded-lg tracking-wider border border-slate-200/50">
              BIS
            </div>
          </div>
        )}

        {/* MENÚ DESKTOP */}
        <nav className="space-y-1.5 w-full">
          {ITEMS_NAVEGACION.map((item) => (
            <div key={item.id}>
              {item.separadorAntes && <div className="h-px bg-slate-100 my-3 mx-1" />}
              <button 
                type="button"
                onClick={() => setPestana(item.id)}
                title={item.label}
                className={`sidebar-nav-item ${sidebarAbierto ? 'justify-start gap-3 px-3.5' : 'justify-center px-0'} ${
                  pestana === item.id 
                    ? 'sidebar-nav-item-active' 
                    : 'sidebar-nav-item-inactive'
                }`}
              >
                {item.icon}
                {sidebarAbierto && <span className="truncate">{item.label}</span>}
              </button>
            </div>
          ))}
        </nav>
      </div>

      {/* MENÚ MÓVIL */}
      <div className="flex md:hidden w-full items-center justify-around">
        {ITEMS_NAVEGACION.map((item) => (
          <button 
            key={item.id}
            type="button"
            onClick={() => setPestana(item.id)}
            className={`p-2.5 rounded-xl transition flex items-center justify-center ${
              pestana === item.id ? 'text-blue-700 bg-blue-50' : 'text-slate-400'
            }`}
          >
            {item.icon}
          </button>
        ))}
      </div>

      {/* RESUMEN DE VISITAS (Desktop) */}
      <div className="hidden md:block bg-slate-50/80 border border-slate-100 p-2.5 rounded-2xl w-full mt-auto mb-2">
        {sidebarAbierto ? (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 tracking-tight">Resumen de visitas</h4>
            <div className="grid grid-cols-2 gap-2 text-center pt-0.5">
              <div className="sidebar-summary-card">
                <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Esta semana</p>
                <span className="text-base font-black text-blue-700 block leading-tight mt-0.5">{asistenciasHoy}</span>
              </div>
              <div className="sidebar-summary-card">
                <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Anterior</p>
                <span className="text-base font-black text-slate-700 block leading-tight mt-0.5">{asistenciasDomingoAnterior}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 py-1">
            <div className="text-center" title="Esta semana">
              <span className="text-[8px] font-bold text-slate-400 block uppercase">Sem</span>
              <span className="text-xs font-black text-blue-700">{asistenciasHoy}</span>
            </div>
            <div className="h-px w-5 bg-slate-200" />
            <div className="text-center" title="Semana anterior">
              <span className="text-[8px] font-bold text-slate-400 block uppercase">Ant</span>
              <span className="text-xs font-black text-slate-700">{asistenciasDomingoAnterior}</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}