interface SidebarProps {
  pestana: string;
  setPestana: (pestana: string) => void;
  asistenciasHoy?: number;
  asistenciasDomingoAnterior?: number;
  sidebarAbierto: boolean;
  setSidebarAbierto: (abierto: boolean) => void;
}

export default function Sidebar({ 
  pestana, 
  setPestana, 
  asistenciasHoy = 0, 
  asistenciasDomingoAnterior = 0,
  sidebarAbierto,
  setSidebarAbierto
}: SidebarProps) {
  
  return (
    <aside className={`
      /* MÓVIL: Fijo abajo, ancho completo, fila horizontal para los iconos */
      fixed bottom-0 left-0 w-full h-28 bg-white border-t border-slate-200 z-50 flex flex-row items-baseline pt-3 pb-6 justify-around px-2 shadow-xl
      
      /* PC (md:): Barra lateral vertical con flex-col y padding limpio */
      md:static md:bottom-auto md:left-auto md:right-auto md:h-screen md:rounded-none md:border-t-0 md:border-r md:border-slate-200/60 md:shadow-none md:flex md:flex-col md:justify-between
      ${sidebarAbierto ? 'md:w-64 md:p-4' : 'md:w-20 md:p-3'} 
      transition-all duration-300 ease-in-out
    `}>
          
      {/* CONTENEDOR SUPERIOR PC: Encabezado y Navegación */}
      <div className="hidden md:flex md:flex-col md:space-y-6 w-full">
        {sidebarAbierto ? (
          <div className="flex items-center justify-between px-1 py-1">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="px-3 py-1.5 bg-slate-100 text-blue-700 font-black text-xs rounded-xl tracking-wider border border-slate-200/60 shrink-0">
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
              className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition shrink-0 cursor-pointer"
              title="Colapsar menú"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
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
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
            
            <div className="px-2 py-1 bg-slate-100 text-blue-700 font-black text-[10px] rounded-lg tracking-wider border border-slate-200/50">
              BIS
            </div>
          </div>
        )}

        {/* Menú de PC */}
        <nav className="space-y-1.5 w-full">
          {/* Control de Entrada */}
          <button 
            type="button"
            onClick={() => setPestana('entrada')}
            title="Control de Entrada"
            className={`w-full flex items-center ${sidebarAbierto ? 'justify-start gap-3 px-3.5' : 'justify-center px-0'} py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer ${
              pestana === 'entrada' ? 'bg-blue-50/80 text-blue-700 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 01-3-3h4a3 3 0 013 3v1" />
            </svg>
            {sidebarAbierto && <span className="truncate">Control de Entrada</span>}
          </button>

          {/* Métricas y Alertas */}
          <button 
            type="button"
            onClick={() => setPestana('metricas')}
            title="Métricas y Alertas"
            className={`w-full flex items-center ${sidebarAbierto ? 'justify-start gap-3 px-3.5' : 'justify-center px-0'} py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer ${
              pestana === 'metricas' ? 'bg-blue-50/80 text-blue-700 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
            </svg>
            {sidebarAbierto && <span className="truncate">Métricas y Alertas</span>}
          </button>

          <div className="h-px bg-slate-100 my-3 mx-1"></div>

          {/* Personas */}
          <button 
            type="button"
            onClick={() => setPestana('personas')}
            title="Personas"
            className={`w-full flex items-center ${sidebarAbierto ? 'justify-start gap-3 px-3.5' : 'justify-center px-0'} py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer ${
              pestana === 'personas' ? 'bg-blue-50/80 text-blue-700 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
            {sidebarAbierto && <span className="truncate">Personas</span>}
          </button>

          {/* Asistencia */}
          <button 
            type="button"
            onClick={() => setPestana('asistencia')}
            title="Asistencia"
            className={`w-full flex items-center ${sidebarAbierto ? 'justify-start gap-3 px-3.5' : 'justify-center px-0'} py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer ${
              pestana === 'asistencia' ? 'bg-blue-50/80 text-blue-700 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008z" />
            </svg>
            {sidebarAbierto && <span className="truncate">Asistencia</span>}
          </button>
        </nav>
      </div>

      {/* MÓVIL: Navegación horizontal limpia de iconos únicamente */}
      <div className="flex md:hidden w-full items-center justify-around">
        <button 
          type="button"
          onClick={() => setPestana('entrada')}
          className={`p-2.5 rounded-xl transition flex items-center justify-center ${pestana === 'entrada' ? 'text-blue-700 bg-blue-50' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 01-3-3h4a3 3 0 013 3v1" />
          </svg>
        </button>

        <button 
          type="button"
          onClick={() => setPestana('metricas')}
          className={`p-2.5 rounded-xl transition flex items-center justify-center ${pestana === 'metricas' ? 'text-blue-700 bg-blue-50' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
          </svg>
        </button>

        <button 
          type="button"
          onClick={() => setPestana('personas')}
          className={`p-2.5 rounded-xl transition flex items-center justify-center ${pestana === 'personas' ? 'text-blue-700 bg-blue-50' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
        </button>

        <button 
          type="button"
          onClick={() => setPestana('asistencia')}
          className={`p-2.5 rounded-xl transition flex items-center justify-center ${pestana === 'asistencia' ? 'text-blue-700 bg-blue-50' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008z" />
          </svg>
        </button>
      </div>

      {/* Resumen de visitas: Oculto en móvil, adaptado correctamente al ancho de la barra en PC */}
      <div className="hidden md:block bg-slate-50/80 border border-slate-100 p-2.5 rounded-2xl w-full mt-auto mb-2">
        {sidebarAbierto ? (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 tracking-tight">Resumen de visitas</h4>
            <div className="grid grid-cols-2 gap-2 text-center pt-0.5">
              <div className="bg-white p-2 rounded-xl border border-slate-100/80 shadow-2xs">
                <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Esta semana</p>
                <span className="text-base font-black text-blue-700 block leading-tight mt-0.5">{asistenciasHoy}</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-slate-100/80 shadow-2xs">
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
            <div className="h-px w-5 bg-slate-200"></div>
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