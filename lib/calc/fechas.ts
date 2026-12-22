const DIA = 86_400_000;
export const parseISO = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
/** Días entre dos fechas, ambas inclusive */
export const diasInclusive = (a: Date, b: Date) => Math.floor((b.getTime() - a.getTime()) / DIA) + 1;
export const diasDelMes = (y: number, m0: number) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();
export function semestreDe(anio: number, semestre: 1 | 2) {
  return semestre === 1
    ? { inicio: new Date(Date.UTC(anio, 0, 1)), fin: new Date(Date.UTC(anio, 5, 30)) }
    : { inicio: new Date(Date.UTC(anio, 6, 1)), fin: new Date(Date.UTC(anio, 11, 31)) };
}
/** Suma meses de calendario sin pasar al mes siguiente si el día no existe (31/1 + 1 mes = 28/2 o 29/2). */
function sumarMesesUTC(fecha: Date, meses: number) {
  const indice = fecha.getUTCFullYear() * 12 + fecha.getUTCMonth() + meses;
  const y = Math.floor(indice / 12);
  const m = indice - y * 12;
  const ultimo = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(fecha.getUTCDate(), ultimo)));
}

/**
 * Años y meses completos entre dos fechas, y los días que no alcanzan para otro mes.
 * 5 años exactos quedan en anios=5, mesesRestantes=0, diasRestantes=0.
 * 5 años y 1 día quedan en anios=5, mesesRestantes=0, diasRestantes=1.
 */
export function antiguedad(ingreso: Date, egreso: Date) {
  let meses = (egreso.getUTCFullYear() - ingreso.getUTCFullYear()) * 12 + (egreso.getUTCMonth() - ingreso.getUTCMonth());
  if (egreso.getUTCDate() < ingreso.getUTCDate()) meses -= 1;
  meses = Math.max(0, meses);
  const ancla = sumarMesesUTC(ingreso, meses);
  const diasRestantes = Math.max(0, Math.round((egreso.getTime() - ancla.getTime()) / DIA));
  return { anios: Math.floor(meses / 12), mesesRestantes: meses % 12, mesesTotales: meses, diasRestantes };
}

/** Lunes a viernes entre dos fechas, ambas inclusive. No resta feriados. */
export function diasHabilesInclusive(desde: Date, hasta: Date) {
  if (hasta < desde) return 0;
  let n = 0;
  const d = new Date(desde.getTime());
  while (d.getTime() <= hasta.getTime()) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) n++;
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return n;
}
