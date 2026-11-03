/**
 * Utilidades para manejo de fechas de negocio (YYYY-MM-DD) y cálculo dinámico de vencimientos
 */

export function obtenerFechaHoyISO() {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function sumarDiasAFechaISO(fechaBaseISO, dias) {
  const base = fechaBaseISO ? new Date(`${fechaBaseISO}T12:00:00Z`) : new Date();
  base.setUTCDate(base.getUTCDate() + Number(dias));
  return base.toISOString().slice(0, 10);
}

export function calcularDiasEntreFechas(fechaInicioISO, fechaFinISO) {
  const inicio = new Date(`${fechaInicioISO}T00:00:00Z`);
  const fin = new Date(`${fechaFinISO}T00:00:00Z`);
  const diffMs = fin.getTime() - inicio.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Regla de negocio:
 * Un préstamo está vencido cuando fecha_limite es anterior a la fecha actual
 * y fecha_devolucion está vacía. Se determina en las consultas, no como estado fijo.
 */
export function evaluarVencimientoPrestamo(prestamo) {
  const hoy = obtenerFechaHoyISO();
  const sinDevolver = !prestamo.fecha_devolucion && prestamo.estado === 'activo';
  const vencido = Boolean(sinDevolver && prestamo.fecha_limite < hoy);
  const dias_retraso = vencido
    ? Math.max(1, calcularDiasEntreFechas(prestamo.fecha_limite, hoy))
    : 0;
  const dias_restantes =
    sinDevolver && !vencido
      ? Math.max(0, calcularDiasEntreFechas(hoy, prestamo.fecha_limite))
      : 0;

  return {
    ...prestamo,
    vencido,
    dias_retraso,
    dias_restantes,
    proximo_a_vencer: Boolean(sinDevolver && !vencido && dias_restantes <= 3)
  };
}
