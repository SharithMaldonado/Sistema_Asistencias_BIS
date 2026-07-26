import * as XLSX from 'xlsx';
import { AsistenciaRegistro } from '../types/asistencia';

export const descargarComoExcel = async (datos: AsistenciaRegistro[]) => {
  try {
    const datosExcel = datos.map(item => ({
      'Nombre Completo': item.personas?.nombre || 'Sin nombre',
      'Fecha de Asistencia': item.fecha
    }));

    const hoja = XLSX.utils.json_to_sheet(datosExcel);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, 'Asistencias');
    hoja['!cols'] = [{ wch: 30 }, { wch: 18 }];

    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const { writeFile } = await import('@tauri-apps/plugin-fs');

      const filePath = await save({
        defaultPath: 'reporte_asistencia.xlsx',
        filters: [{ name: 'Libro de Excel', extensions: ['xlsx'] }]
      });

      if (filePath) {
        const excelArrayBuffer = XLSX.write(libro, { bookType: 'xlsx', type: 'array' });
        const bytes = new Uint8Array(excelArrayBuffer);
        await writeFile(filePath, bytes);
      }
    } else {
      XLSX.writeFile(libro, 'reporte_asistencia.xlsx');
    }
  } catch (error) {
    console.error("Error al exportar archivo Excel:", error);
  }
};