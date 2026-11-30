import Link from "next/link";
import { IconoBuscar } from "@/components/IconoBuscar";
import { CALCULADORAS, SITE, calcsDe, categoriasConContenido, urlCalc } from "@/lib/content";
import { hoyISO } from "@/lib/format";

export function Footer() {
  const cats = categoriasConContenido();
  const anio = Number(hoyISO().slice(0, 4));

  return (
    <footer className="pie">
      <div className="wrap">
        <div className="arriba">
          <div>
            <Link className="logo" href="/">calcu<em>lalo</em></Link>
            <p className="lema-p">Las cuentas de la vida en Argentina, hechas con la norma vigente.</p>
          </div>
          <form className="buscar" role="search" action="/buscar/" method="get">
            <label className="sr" htmlFor="q-pie">Buscar calculadora</label>
            <input id="q-pie" name="q" type="search" placeholder={`Buscá entre ${CALCULADORAS.length} calculadoras`} aria-label="Buscar" autoComplete="off" />
            <button type="submit"><IconoBuscar /><span className="sr">Buscar</span></button>
          </form>
        </div>
        <div className="mapa">
          <nav aria-labelledby="pie-noticias">
            <h2 id="pie-noticias">Noticias</h2>
            <ul>
              <li><Link href="/noticias/">Últimas noticias</Link></li>
              <li><Link href="/noticias/?tipo=actualidad">Actualidad</Link></li>
              <li><Link href="/noticias/?tipo=guia">Guías</Link></li>
              <li><Link href="/noticias/rss.xml">RSS</Link></li>
            </ul>
          </nav>
          {cats.map((c) => (
            <nav key={c.slug} aria-labelledby={`pie-${c.slug}`}>
              <h2 id={`pie-${c.slug}`}><Link href={`/${c.slug}/`}>{c.nombre}</Link></h2>
              <ul>
                {calcsDe(c.slug).map((calc) => (
                  <li key={calc.slug}><Link href={urlCalc(calc)}>{calc.nombre}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="base">
          <p>{SITE.descargo} Cada calculadora indica la norma y la fecha de los valores que usa.</p>
          <p>© {anio} calculalo.com.ar · Redacción Calculalo</p>
        </div>
      </div>
    </footer>
  );
}
