/** Zona del sitio. Córdoba está en UTC−3 todo el año (sin horario de verano). */
export const ZONA_HORARIA = "America/Argentina/Cordoba";

const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

const DIA_MS = 86_400_000;

function parte(partes: Intl.DateTimeFormatPart[], tipo: Intl.DateTimeFormatPartTypes): string {
  return partes.find((p) => p.type === tipo)?.value ?? "";
}

export const fechaAR = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}/${y}`;
};

/** "11 de noviembre de 2026" */
export const fechaLargaAR = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} de ${MESES_LARGOS[m - 1]} de ${y}`;
};

/** "30 nov 2026" */
export function fechaRevista(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MESES_CORTOS[m - 1]} ${y}`;
}

/** "Lunes 30 de noviembre de 2026". El día de la semana sale de la fecha civil, no del huso del servidor. */
export function fechaMastil(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dia = DIAS[dt.getUTCDay()];
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${d} de ${MESES_LARGOS[m - 1]} de ${y}`;
}

/**
 * Fecha civil YYYY-MM-DD en la zona del sitio.
 * `ahora` se puede fijar en tests; en runtime es el reloj del momento.
 */
export function hoyISO(ahora: Date = new Date(), timeZone = ZONA_HORARIA): string {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(ahora);
  return `${parte(partes, "year")}-${parte(partes, "month")}-${parte(partes, "day")}`;
}

/** Milisegundos hasta la próxima medianoche en la zona del sitio. */
export function msHastaMedianoche(ahora: Date = new Date(), timeZone = ZONA_HORARIA): number {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(ahora);
  let hora = Number(parte(partes, "hour") || "0");
  if (hora === 24) hora = 0;
  const minuto = Number(parte(partes, "minute") || "0");
  const segundo = Number(parte(partes, "second") || "0");
  const transcurrido = ((hora * 60 + minuto) * 60 + segundo) * 1000 + ahora.getMilliseconds();
  const falta = DIA_MS - transcurrido;
  return falta > 0 ? falta : DIA_MS;
}

/** Días de calendario entre dos ISO. Positivo si `hasta` es posterior. */
export function diasEntre(desde: string, hasta: string): number {
  const [y1, m1, d1] = desde.split("-").map(Number);
  const [y2, m2, d2] = hasta.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / DIA_MS);
}

/** "Hoy", "1 día" o "18 días". */
export function etiquetaDias(dias: number): string {
  if (dias === 0) return "Hoy";
  if (dias === 1) return "1 día";
  return `${dias} días`;
}

export function diaYMesCorto(iso: string): { dia: number; mes: string } {
  const [, m, d] = iso.split("-");
  return { dia: Number(d), mes: MESES_CORTOS[Number(m) - 1] ?? "" };
}

/** Columna de fecha de «Lo último»: "30 nov" + "Hoy" o el día de la semana. */
export function partesFecha(iso: string, hoy = hoyISO()): { diaMes: string; detalle: string } {
  const [y, m, d] = iso.split("-").map(Number);
  const diaMes = `${d} ${MESES_CORTOS[m - 1]}`;
  if (iso === hoy) return { diaMes, detalle: "Hoy" };
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dia = DIAS[dt.getUTCDay()];
  return { diaMes, detalle: `${dia.charAt(0).toUpperCase()}${dia.slice(1)}` };
}
