export const DIAS_RECONFIRMACION_CELULAR = 120;

export function estadoConfirmacionCelular(fechaIso?: string | null) {
  if (!fechaIso) {
    return {
      requiereConfirmacion: true,
      diasDesdeConfirmacion: null as number | null,
      etiqueta: 'Sin confirmar',
    };
  }

  const [y, m, d] = fechaIso.split('-').map(Number);
  const fechaConfirm = new Date(y, m - 1, d).getTime();
  const hoyDate = new Date();
  const hoy = new Date(hoyDate.getFullYear(), hoyDate.getMonth(), hoyDate.getDate()).getTime();

  const dias = Math.floor((hoy - fechaConfirm) / (1000 * 60 * 60 * 24));
  const requiere = dias >= DIAS_RECONFIRMACION_CELULAR;

  return {
    requiereConfirmacion: requiere,
    diasDesdeConfirmacion: dias,
    etiqueta: requiere ? `Toca confirmar (${dias}d)` : `Confirmado (${dias}D)`,
  };
}