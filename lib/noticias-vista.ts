import { DESTACADAS } from "@/lib/content";
import { ipc, ipcFila, PROCEDENCIA } from "@/lib/data";
import { fechaVisible, type Nota } from "@/lib/noticias";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export type CifraNota = { valor: string; detalle: string };

export type ProximoDato = {
  fecha: string;
  hora: string;
  cuando: string;
  texto: string;
  fuente: string;
  fuenteUrl: string;
};

function mesDe(periodo: string): string {
  const mes = Number(periodo.split("-")[1]);
  return MESES[mes - 1] ?? periodo;
}

function horaCorta(hora: string): string {
  const [h, min] = hora.split(":");
  if (!h) return hora;
  if (!min || min === "00") return `${Number(h)} h`;
  return `${Number(h)}:${min}`;
}

/** Notas de las calculadoras destacadas del repo, en ese orden. Sin ranking de lecturas. */
export function notasDestacadas(notas: Nota[]): Nota[] {
  const out: Nota[] = [];
  for (const slug of DESTACADAS) {
    const nota = notas.find((n) => n.calculadoraRelacionada.slug === slug);
    if (nota && !out.some((n) => n.slug === nota.slug)) out.push(nota);
  }
  return out;
}

/** Variaciones del IPC que la nota cita y que están en la serie oficial. */
export function cifrasDeNota(nota: Nota): { cifras: CifraNota[]; fuente: string } | null {
  if (nota.calculadoraRelacionada.slug !== "inflacion") return null;
  const fila = ipcFila(ipc.ultimoPeriodo);
  if (!fila || fila.varMensual == null) return null;
  const texto = `${nota.titulo}\n${nota.bajada}\n${nota.cuerpo}`;
  const mensual = fila.varMensual.toLocaleString("es-AR");
  if (!texto.includes(`${mensual}%`)) return null;
  const cifras: CifraNota[] = [{ valor: `${mensual}%`, detalle: `Mensual, ${mesDe(ipc.ultimoPeriodo)}` }];
  if (fila.varInteranual != null) {
    const interanual = fila.varInteranual.toLocaleString("es-AR");
    if (texto.includes(`${interanual}%`)) cifras.push({ valor: `${interanual}%`, detalle: "Interanual" });
  }
  return { cifras, fuente: `${PROCEDENCIA.ipc.nombre}. ${PROCEDENCIA.ipc.vigencia}.` };
}

/** Próxima publicación del IPC, si la fecha todavía no pasó. */
export function proximoDatoOficial(hoy: string): ProximoDato | null {
  const p = ipc.proximaPublicacion;
  if (!p?.fecha || p.fecha < hoy) return null;
  const [anio, mes, dia] = p.fecha.split("-").map(Number);
  const hora = p.hora ? horaCorta(p.hora) : "";
  return {
    fecha: p.fecha,
    hora: p.hora,
    cuando: `${dia} de ${MESES[mes - 1]} de ${anio}${hora ? `, ${hora}` : ""}`,
    texto: `El INDEC publica el IPC de ${mesDe(p.periodo)}${hora ? `, a las ${hora}` : ""}.`,
    fuente: "Calendario INDEC del segundo semestre de 2026.",
    fuenteUrl: p.fuente,
  };
}

export function agruparPorDia(notas: Nota[]): { iso: string; notas: Nota[] }[] {
  const grupos: { iso: string; notas: Nota[] }[] = [];
  for (const nota of notas) {
    const iso = fechaVisible(nota);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.iso === iso) ultimo.notas.push(nota);
    else grupos.push({ iso, notas: [nota] });
  }
  return grupos;
}
