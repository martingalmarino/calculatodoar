const f2 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
export const pesos = (n: number) => `$ ${f2.format(n)}`;
export const pesos0 = (n: number) => `$ ${f0.format(Math.round(n))}`;
export const pct = (n: number) => `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(n * 100)} %`;
export const fechaAR = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}/${y}`;
};
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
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

/** "Lunes 30 de noviembre de 2026" */
export function fechaMastil(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dia = DIAS[dt.getUTCDay()];
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${d} de ${MESES_LARGOS[m - 1]} de ${y}`;
}

/** Hoy en Argentina, YYYY-MM-DD. */
export function hoyISO(timeZone = "America/Argentina/Buenos_Aires"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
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

/** Convierte "1.500.000,50" en 1500000.5 */
export const parsePesos = (s: string) => Number(s.replace(/[^\d,]/g, "").replace(",", ".")) || 0;
/** Máscara es-AR mientras se tipea */
export function maskPesos(s: string) {
  const raw = s.replace(/[^\d,]/g, "");
  const [i, d] = raw.split(",");
  const ent = i ? f0.format(Number(i)) : "";
  return d !== undefined ? `${ent},${d.slice(0, 2)}` : ent;
}
