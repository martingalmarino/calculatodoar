import { antiguedad, diasDelMes, diasHabilesInclusive, diasInclusive, parseISO } from "./fechas";

export interface IndemnizacionInput {
  ingreso: string;
  egreso: string;
  mejorRemuneracion: number;
  /** true si el despido ocurrió superado el período de prueba */
  superoPrueba: boolean;
  huboPreaviso: boolean;
  /** Tope del art. 245: 3 veces el salario promedio del convenio (0 si no aplica) */
  topeConvenio: number;
  vacacionesGozadas: number;
}
export interface IndemnizacionParams {
  pisoTope: number;
  preaviso: { hasta5Anios: number; masDe5Anios: number };
  integracion: boolean;
  vacaciones: { hasta: number | null; dias: number }[];
  diasDelSemestre: (anio: number, semestre: 1 | 2) => number;
}

export function calcularIndemnizacion(i: IndemnizacionInput, p: IndemnizacionParams) {
  const ing = parseISO(i.ingreso);
  const egr = parseISO(i.egreso);
  if (Number.isNaN(ing.getTime()) || Number.isNaN(egr.getTime()) || egr < ing) return null;
  const rem = Math.max(0, i.mejorRemuneracion);
  const ant = antiguedad(ing, egr);

  // Art. 245 (Ley 27.802): base con tope de convenio y piso del 67%
  let base = rem;
  if (i.topeConvenio > 0) base = Math.max(Math.min(rem, i.topeConvenio), rem * p.pisoTope);
  const anios = Math.max(1, ant.anios + (ant.mesesRestantes > 3 ? 1 : 0));
  const antiguedadMonto = i.superoPrueba ? anios * base : 0;

  // Art. 231 inc. b: 1 mes si la antigüedad no excede de 5 años; 2 meses si es superior.
  // 5 años, 0 meses y 0 días no excede. Un día (o un mes) de más ya es superior.
  const excedeCincoAnios = ant.anios > 5 || (ant.anios === 5 && (ant.mesesRestantes > 0 || ant.diasRestantes > 0));
  const preaviso = !i.huboPreaviso && i.superoPrueba ? rem * (excedeCincoAnios ? p.preaviso.masDe5Anios : p.preaviso.hasta5Anios) : 0;
  const y = egr.getUTCFullYear(), m = egr.getUTCMonth();
  const dm = diasDelMes(y, m);
  const integracion = p.integracion && !i.huboPreaviso && i.superoPrueba ? (rem / dm) * (dm - egr.getUTCDate()) : 0;
  const diasMes = (rem / dm) * egr.getUTCDate();

  // Vacaciones no gozadas (arts. 150, 151, 153, 155 y 156).
  // Art. 151: hace falta la mitad, como mínimo, de los días hábiles del año calendario.
  // Si el ingreso fue en ese mismo año, el tramo empieza ese día: trabajar menos de
  // esa mitad (un ingreso reciente, de menos de medio año) tampoco cumple el mínimo.
  // Art. 153: 1 día cada 20 de trabajo efectivo, en parte entera. Sin parte de
  // asistencia, el trabajo efectivo se aproxima con los lunes a viernes (el art. 151
  // cuenta como hábiles los feriados en los que normalmente se trabajaría).
  // Si se llegó a la mitad, sigue el proporcional del art. 156: escala × días / 365.
  const escala = p.vacaciones.find((v) => v.hasta === null || ant.anios < v.hasta) ?? p.vacaciones[p.vacaciones.length - 1];
  const inicioAnio = new Date(Date.UTC(y, 0, 1));
  const finAnio = new Date(Date.UTC(y, 11, 31));
  const desdeAnio = ing > inicioAnio ? ing : inicioAnio;
  const diasAnio = diasInclusive(desdeAnio, egr);
  const diasHabilesAnio = diasHabilesInclusive(inicioAnio, finAnio);
  const diasHabilesTrabajados = diasHabilesInclusive(desdeAnio, egr);
  const vacacionesArt153 = diasHabilesTrabajados < diasHabilesAnio / 2;
  const diasDevengados = vacacionesArt153 ? Math.floor(diasHabilesTrabajados / 20) : (escala.dias * diasAnio) / 365;
  const diasVac = Math.max(0, diasDevengados - Math.max(0, i.vacacionesGozadas));
  const vacaciones = (rem / 25) * diasVac;

  // SAC proporcional con los días reales del semestre, y SAC sobre preaviso e integración (1/12)
  const sem: 1 | 2 = m < 6 ? 1 : 2;
  const inicioSem = new Date(Date.UTC(y, sem === 1 ? 0 : 6, 1));
  const divisor = p.diasDelSemestre(y, sem);
  const sacProporcional = (rem / 2) * (diasInclusive(ing > inicioSem ? ing : inicioSem, egr) / divisor);
  const sacPreaviso = (preaviso + integracion) / 12;

  const total = antiguedadMonto + preaviso + integracion + diasMes + vacaciones + sacProporcional + sacPreaviso;
  return {
    anios: ant.anios, meses: ant.mesesRestantes, aniosComputados: i.superoPrueba ? anios : 0, base,
    antiguedad: antiguedadMonto, preaviso, integracion, diasMes, diasVacaciones: diasVac,
    vacacionesArt153, diasHabilesTrabajados, vacaciones, sacProporcional, sacPreaviso, total,
  };
}
