import * as XLSX from 'xlsx';

export interface TopAsistencia {
  persona_id: string;
  nombre: string;
  asistencias_mes_actual: number;
  total_asistencias_anio: number;
}

export interface AlertaDesercion {
  persona_id: string;
  nombre: string;
  celular: string | null;
  dias_ausente: number;
  ultima_asistencia: string | null;
  total_asistencias_historico: number;
}

export const exportarMetricasAExcel = async (
  topAsistencias: TopAsistencia[],
  alertas: AlertaDesercion[]
) => {
  // 1. Filtrar las alertas según la regla de negocio actual:
  //    >= 20 asistencias en el año Y >= 60 días de ausencia (2 meses)
  const alertasFiltradas = alertas.filter(
    item => item.total_asistencias_historico >= 20 && item.dias_ausente >= 60
  );

  if (topAsistencias.length === 0 && alertasFiltradas.length === 0) return;

  try {
    const libro = XLSX.utils.book_new();

    // 1. Hoja Ranking
    const datosRanking = topAsistencias.map(item => ({
      'Nombre Completo': item.nombre,
      'Asistencias (Mes Actual)': item.asistencias_mes_actual,
      'Total Asistencias (Año)': item.total_asistencias_anio
    }));
    const hojaRanking = XLSX.utils.json_to_sheet(datosRanking);
    hojaRanking['!cols'] = [{ wch: 30 }, { wch: 22 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(libro, hojaRanking, 'Ranking de Asistencia');

    // 2. Hoja Alertas (Usamos la lista filtrada)
    const datosAlertas = alertasFiltradas.map(item => ({
      'Nombre Completo': item.nombre,
      'Celular': item.celular || 'Sin registrar',
      'Días Ausente': item.dias_ausente,
      'Última Asistencia': item.ultima_asistencia || 'Nunca',
      'Total Asistencias Historico': item.total_asistencias_historico
    }));
    const hojaAlertas = XLSX.utils.json_to_sheet(datosAlertas);
    hojaAlertas['!cols'] = [{ wch: 30 }, { wch: 18 }, { wch: 15 }, { wch: 20 }, { wch: 25 }];
    XLSX.utils.book_append_sheet(libro, hojaAlertas, 'Alertas de Deserción');

    const nombreArchivo = `Reporte_Metricas_${new Date().toISOString().split('T')[0]}.xlsx`;

    // 3. Verificación de entorno Tauri v2 vs Web
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const { writeFile } = await import('@tauri-apps/plugin-fs');

      const filePath = await save({
        defaultPath: nombreArchivo,
        filters: [{ name: 'Libro de Excel', extensions: ['xlsx'] }]
      });

      if (filePath) {
        const excelArrayBuffer = XLSX.write(libro, { bookType: 'xlsx', type: 'array' });
        const bytes = new Uint8Array(excelArrayBuffer);
        await writeFile(filePath, bytes);
      }
    } else {
      XLSX.writeFile(libro, nombreArchivo);
    }
  } catch (error) {
    console.error('Error al exportar métricas a Excel:', error);
  }
};