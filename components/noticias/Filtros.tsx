import type { ReactNode } from "react";
import Link from "next/link";
import { CATEGORIA_LABEL, TIPO_LABEL, getNotasPublicadas, urlPortada, type FiltroNoticias, type Nota, type NotaFrontmatter } from "@/lib/noticias";

const TEMAS = Object.keys(CATEGORIA_LABEL) as NotaFrontmatter["categoria"][];
const TIPOS = Object.keys(TIPO_LABEL) as NotaFrontmatter["tipo"][];

function contar(notas: Nota[], pred: (n: Nota) => boolean) {
  return notas.reduce((n, nota) => n + (pred(nota) ? 1 : 0), 0);
}

function Pill({ href, activo, children }: { href: string; activo: boolean; children: ReactNode }) {
  return (
    <Link href={href} aria-current={activo ? "page" : undefined}>
      {children}
    </Link>
  );
}

export function Filtros({ filtro }: { filtro: FiltroNoticias }) {
  const notas = getNotasPublicadas();
  const cat = filtro.categoria || "";
  const tipo = filtro.tipo || "";
  const porTipo = tipo ? notas.filter((n) => n.tipo === tipo) : notas;
  const porTema = cat ? notas.filter((n) => n.categoria === cat) : notas;
  return (
    <nav className="filtros" aria-label="Filtrar noticias">
      <div className="g">
        <span className="lab" id="filtro-tema">Tema</span>
        <ul className="pildoras" aria-labelledby="filtro-tema">
          <li><Pill href={urlPortada(1, { tipo })} activo={!cat}>Todas <span className="c">({porTipo.length})</span></Pill></li>
          {TEMAS.map((c) => (
            <li key={c}>
              <Pill href={urlPortada(1, { categoria: c, tipo })} activo={cat === c}>
                {CATEGORIA_LABEL[c]} <span className="c">({contar(porTipo, (n) => n.categoria === c)})</span>
              </Pill>
            </li>
          ))}
        </ul>
      </div>
      <div className="g">
        <span className="lab" id="filtro-tipo">Tipo</span>
        <ul className="pildoras" aria-labelledby="filtro-tipo">
          <li><Pill href={urlPortada(1, { categoria: cat })} activo={!tipo}>Todas <span className="c">({porTema.length})</span></Pill></li>
          {TIPOS.map((t) => (
            <li key={t}>
              <Pill href={urlPortada(1, { categoria: cat, tipo: t })} activo={tipo === t}>
                {t === "guia" ? "Guías" : TIPO_LABEL[t]} <span className="c">({contar(porTema, (n) => n.tipo === t)})</span>
              </Pill>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
