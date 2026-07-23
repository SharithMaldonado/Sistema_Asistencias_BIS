import * as XLSX from 'xlsx';
import { Persona } from '../components/personas/ListaPersonas';
import { 
  calcularAsistenciasMes, 
  calcularAsistenciasAnio, 
  obtenerUltimaAsistencia, 
  esActivo 
} from './asistenciaUtils';

export const exportarPersonasAExcel = async (personas: Persona[]) => {
  try {
    // 1. Mapear los datos de las personas al formato de celdas de Excel
    const datosExcel = personas.map(p => {
      const activo = esActivo(p.asistencias);
      let estadoLabel = 'Inactivo';
      if (p.bautizado) estadoLabel = '✨ Bautizado';
      else if (activo) estadoLabel = 'Activo';

      return {
        'Nombre Completo': p.nombre,
        'Estado': estadoLabel,
        'Género': p.genero ? (p.genero === 'femenino' ? 'Femenino' : 'Masculino') : '—',
        'Celular': p.celular || '—',
        'Observaciones': p.observaciones || '—',
        'Invitado Por': p.referencia_invitado || 'Ninguno',
        'Asistencias Mes': calcularAsistenciasMes(p.asistencias),
        'Asistencias Año': calcularAsistenciasAnio(p.asistencias),
        'Última Asistencia': obtenerUltimaAsistencia(p.asistencias)
      };
    });

    // 2. Generar el libro de trabajo (Workbook) de SheetJS
    const hoja = XLSX.utils.json_to_sheet(datosExcel);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, 'Asistentes');

    // Definir anchos automáticos de columna
    hoja['!cols'] = [
      { wch: 25 }, // Nombre
      { wch: 15 }, // Estado
      { wch: 12 }, // Género
      { wch: 15 }, // Celular
      { wch: 25 }, // Observaciones
      { wch: 20 }, // Invitado por
      { wch: 16 }, // Mes
      { wch: 16 }, // Año
      { wch: 20 }  // Última
    ];

    // 3. Verificación del entorno Tauri vs Web
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const { writeFile } = await import('@tauri-apps/plugin-fs');

      const filePath = await save({
        defaultPath: 'reporte_asistentes.xlsx',
        filters: [{ name: 'Libro de Excel', extensions: ['xlsx'] }]
      });

      if (filePath) {
        const excelArrayBuffer = XLSX.write(libro, { bookType: 'xlsx', type: 'array' });
        const bytes = new Uint8Array(excelArrayBuffer);
        await writeFile(filePath, bytes);
      }
    } else {
      // Descarga tradicional en navegador web
      XLSX.writeFile(libro, 'reporte.xlsx');
    }
  } catch (error) {
    console.error('Error al exportar reporte de personas a Excel:', error);
  }
};