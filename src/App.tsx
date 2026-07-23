import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import Sidebar from './components/layout/Sidebar';
import PanelMetricas from './components/metricas/PanelMetricas';
import ListaPersonas from './components/personas/ListaPersonas';
import NuevoRegistroModal from './components/asistencias/ModuloEntrada/NuevoRegistroModal'; 
import ListaAsistencias from './components/asistencias/ListaAsistencias';
import ControlAsistencia from './components/asistencias/ModuloEntrada/ControlAsistencia';

// IMPORTACIONES PARA AUTO-UPDATE MÓVIL
import { getVersion } from '@tauri-apps/api/app';
import { openUrl } from '@tauri-apps/plugin-opener';

// Interface para TypeScript
interface AppVersion {
  id: number;
  platform: string;
  latest_version: string;
  download_url: string;
  force_update: boolean;
}

export default function App() {
  const [sidebarAbierto, setSidebarAbierto] = useState(true);
  const [pestana, setPestana] = useState('entrada'); 
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [modalAbierto, setModalAbierto] = useState(false);

  // ESTADO PARA ACTUALIZACIÓN MÓVIL
  const [updateInfo, setUpdateInfo] = useState<AppVersion | null>(null);

  // ESTADOS PARA LOS CONTEOS DEL SIDEBAR
  const [asistenciasHoy, setAsistenciasHoy] = useState(0);
  const [asistenciasAnterior, setAsistenciasAnterior] = useState(0);

  // 1. VERIFICAR ACTUALIZACIÓN MÓVIL
  const verificarActualizacionMovil = async () => {
    try {
      const versionActual = await getVersion();

      // Consultar la versión más reciente en Supabase
      const { data, error } = await supabase
        .from('app_versions')
        .select('*')
        .eq('platform', 'android')
        .single();

      if (error || !data) return;

      const infoVersión = data as AppVersion;

      if (esNuevaVersion(versionActual, infoVersión.latest_version)) {
        setUpdateInfo(infoVersión);
      }
    } catch (err) {
      console.log('Verificación de actualización omitida o fallida:', err);
    }
  };

  // Comparador SemVer ("0.1.17" vs "0.1.18")
  const esNuevaVersion = (actual: string, nueva: string) => {
    const cParts = actual.split('.').map(Number);
    const nParts = nueva.split('.').map(Number);

    for (let i = 0; i < Math.max(cParts.length, nParts.length); i++) {
      const c = cParts[i] || 0;
      const n = nParts[i] || 0;
      if (n > c) return true;
      if (n < c) return false;
    }
    return false;
  };

  // Obtener fechas locales de Domingos
  const obtenerFechasDomingosLocales = () => {
    const hoy = new Date();
    const diaSemana = hoy.getDay(); 

    const domActual = new Date(hoy);
    domActual.setDate(hoy.getDate() - diaSemana);

    const domAnterior = new Date(domActual);
    domAnterior.setDate(domActual.getDate() - 7);

    const formatearFechaLocal = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    return {
      domingoActual: formatearFechaLocal(domActual),
      domingoAnterior: formatearFechaLocal(domAnterior),
    };
  };

  // Cargar métricas de asistencias
  const cargarResumenAsistencias = async () => {
    const { domingoActual, domingoAnterior } = obtenerFechasDomingosLocales();

    const [resHoy, resAnterior] = await Promise.all([
      supabase
        .from('asistencias')
        .select('*', { count: 'exact', head: true })
        .eq('fecha', domingoActual),
      
      supabase
        .from('asistencias')
        .select('*', { count: 'exact', head: true })
        .eq('fecha', domingoAnterior)
    ]);

    setAsistenciasHoy(resHoy.count || 0);
    setAsistenciasAnterior(resAnterior.count || 0);
  };

  useEffect(() => {
    cargarResumenAsistencias();
    verificarActualizacionMovil();

    const canalAsistencias = supabase
      .channel('cambios-asistencias')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'asistencias' },
        () => {
          cargarResumenAsistencias();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canalAsistencias);
    };
  }, []);

  const mostrarNotificacion = (texto: string, tipo: string) => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 5500);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8fafc] font-sans antialiased text-slate-600">
      
      {/* BARRA LATERAL IZQUIERDA */}
      <Sidebar 
        pestana={pestana} 
        setPestana={setPestana} 
        asistenciasHoy={asistenciasHoy}
        asistenciasDomingoAnterior={asistenciasAnterior}
        sidebarAbierto={sidebarAbierto}
        setSidebarAbierto={setSidebarAbierto}
      />

      {/* CONTENEDOR PRINCIPAL QUE EXPANDE AL 100% */}
      <main className="flex-1 flex flex-col justify-between overflow-y-auto relative w-full min-w-0 transition-all duration-300 pb-20 md:pb-0">      
        
        {/* Notificación flotante global */}
        {mensaje.texto && (
          <div className={`fixed top-16 left-1/2 -translate-x-1/2 w-11/12 max-w-md px-5 py-3 rounded-2xl text-xs font-bold text-center shadow-2xl border z-50 transition-all duration-300 animate-fade-in ${
            mensaje.tipo === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-emerald-500/10' :
            mensaje.tipo === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800 shadow-amber-500/10' : 'bg-rose-50 border-rose-200 text-rose-800 shadow-rose-500/10'
          }`}>
            {mensaje.texto}
          </div>
        )}

        {/* CONTENIDO EXPANDIDO */}
        <section className="flex-1 px-4 sm:px-10 py-6 w-full flex flex-col items-center justify-center min-w-0 mt-8 md:mt-0">
          <div className="w-full flex-1 flex flex-col items-center justify-center">
            {(() => {
              switch (pestana) {
                case 'entrada':
                  return (
                    <ControlAsistencia 
                      onNotificacion={mostrarNotificacion}
                      onAbrirModal={() => setModalAbierto(true)}
                      onActualizarResumen={cargarResumenAsistencias}
                    />
                  );
                case 'metricas':
                  return <PanelMetricas />;
                case 'personas':
                  return <ListaPersonas />;
                case 'asistencia':
                  return <ListaAsistencias />;
                default:
                  return (
                    <div className="text-center py-8 text-slate-400 text-sm font-semibold">
                      Sección en construcción 🚀
                    </div>
                  );
              }
            })()}
          </div>
        </section>

        <footer className="h-12 border-t border-slate-100/60 flex items-center justify-center gap-3 text-[11px] text-slate-400 font-semibold tracking-wide mt-4 mb-4">
          
        </footer>

      </main>

      <NuevoRegistroModal 
        isOpen={modalAbierto} 
        onClose={() => setModalAbierto(false)} 
        onSuccess={(nombreFormateado) => {
          mostrarNotificacion(`✨ Creado y Registrado: ${nombreFormateado}`, 'success');
          cargarResumenAsistencias();
        }}
      />

      {/* MODAL / AVISO DE NUEVA VERSIÓN MÓVIL */}
      {updateInfo && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl border border-slate-100 animate-fade-in">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-xl">
              🚀
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">¡Nueva actualización!</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Hay una nueva versión disponible (<span className="font-semibold text-slate-700">v{updateInfo.latest_version}</span>). Descárgala para obtener las últimas funciones.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => openUrl(updateInfo.download_url)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
              >
                Descargar APK
              </button>
              {!updateInfo.force_update && (
                <button
                  onClick={() => setUpdateInfo(null)}
                  className="w-full py-2.5 text-slate-400 hover:text-slate-600 text-xs font-semibold rounded-xl transition-all"
                >
                  Más tarde
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}