import cuentasJson from "@/data/cuentas-fin-de-ano.json";
import cifrasJson from "@/data/cifras-hoy.json";
import { AGENDA, type ItemAgenda } from "@/lib/agenda";
import { getCalc, type Calculadora, type CategoriaSlug } from "@/lib/content";
import { getNotaPorSlug, urlNota, type Nota } from "@/lib/noticias";

export type CifraHoy = {
  id: string;
  valor: string;
  detalle: string;
  enlace: string;
  href: string;
  nota: string;
  cita: string;
};

export const CIFRAS_HOY = cifrasJson as CifraHoy[];

type FichaJson = {
  categoria: CategoriaSlug;
  slug: string;
  cuando?: string;
  nota?: string;
  cita?: string;
};

export const CUENTAS_FIN_DE_ANO = {
  kicker: cuentasJson.kicker,
  titulo: cuentasJson.titulo,
  intro: cuentasJson.intro,
  fichas: cuentasJson.fichas as FichaJson[],
};

export type FichaFinDeAno = {
  cuando?: string;
  nota?: string;
  cita?: string;
  calc: Calculadora;
};

/** La tapa usa la más reciente. El costado, las tres que siguen. Lo último repite la tapa. */
export function armarHome(notas: Nota[]) {
  return {
    principal: notas[0],
    costado: notas.slice(1, 4),
    ultimas: notas.slice(0, 5),
  };
}

export function notasDeCategoria(notas: Nota[], slug: CategoriaSlug): Nota[] {
  return notas.filter((n) => n.categoria === slug);
}

export function guiasPublicadas(notas: Nota[]): Nota[] {
  return notas.filter((n) => n.tipo === "guia");
}

/** Ítems de la agenda oficial que todavía no pasaron. */
export function agendaFinDeAno(hoy: string): ItemAgenda[] {
  return AGENDA.filter((a) => a.fecha >= hoy);
}

export function fichasFinDeAno(): FichaFinDeAno[] {
  return CUENTAS_FIN_DE_ANO.fichas.flatMap((f) => {
    const calc = getCalc(f.categoria, f.slug);
    if (!calc) return [];
    return [{ cuando: f.cuando, nota: f.nota, cita: f.cita, calc }];
  });
}

export function textoNota(nota: Nota): string {
  return `${nota.titulo}\n${nota.bajada}\n${nota.cuerpo}`;
}

/** Cada cifra tiene que estar citada en una nota publicada y enlazar a esa nota o a una calculadora real. */
export function cifrasInvalidas(): string[] {
  const errores: string[] = [];
  for (const c of CIFRAS_HOY) {
    const nota = getNotaPorSlug(c.nota);
    if (!nota) {
      errores.push(`${c.id}: no existe la nota publicada ${c.nota}`);
      continue;
    }
    if (!textoNota(nota).includes(c.cita)) {
      errores.push(`${c.id}: la nota ${c.nota} no contiene «${c.cita}»`);
    }
    if (c.href.startsWith("/noticias/")) {
      if (c.href !== urlNota(c.nota)) errores.push(`${c.id}: href ${c.href} no es la nota citada`);
    } else {
      const m = c.href.match(/^\/([a-z-]+)\/([a-z0-9-]+)\/$/);
      if (!m || !getCalc(m[1], m[2])) errores.push(`${c.id}: href ${c.href} no es una calculadora`);
    }
  }
  return errores;
}

export function fichasInvalidas(): string[] {
  const errores: string[] = [];
  const fichas = CUENTAS_FIN_DE_ANO.fichas;
  if (fichasFinDeAno().length !== fichas.length) {
    errores.push("hay una ficha que no corresponde a una calculadora publicada");
  }
  for (const f of fichas) {
    if (!f.nota && !f.cita) continue;
    if (!f.nota || !f.cita) {
      errores.push(`${f.slug}: cita y nota van juntas`);
      continue;
    }
    const nota = getNotaPorSlug(f.nota);
    if (!nota) {
      errores.push(`${f.slug}: no existe la nota ${f.nota}`);
      continue;
    }
    if (!textoNota(nota).includes(f.cita)) {
      errores.push(`${f.slug}: la nota ${f.nota} no contiene «${f.cita}»`);
    }
    if (f.cuando && !getCalc(f.categoria, f.slug)) {
      errores.push(`${f.slug}: calculadora inexistente`);
    }
  }
  return errores;
}

export function cifraPorId(id: string): CifraHoy | undefined {
  return CIFRAS_HOY.find((c) => c.id === id);
}
