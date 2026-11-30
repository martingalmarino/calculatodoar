import Link from "next/link";
import { IconoBuscar } from "@/components/IconoBuscar";
import { categoriasConContenido } from "@/lib/content";
import { fechaMastil, fechaRevista, hoyISO } from "@/lib/format";
import { fechaVisible, getNotasPublicadas } from "@/lib/noticias";

export function Header({ actual }: { actual?: string }) {
  const hoy = hoyISO();
  const ultima = getNotasPublicadas()[0];
  const act = ultima ? fechaVisible(ultima) : undefined;
  const cats = categoriasConContenido();

  return (
    <header className="sitio">
      <div className="franja">
        <div className="wrap">
          <p><time dateTime={hoy}>{fechaMastil(hoy)}</time></p>
          <nav aria-label="Accesos">
            <Link className="ocu" href="/noticias/">Noticias</Link>
            <Link className="ocu" href="/noticias/?tipo=guia">Guías</Link>
            <Link href="/noticias/rss.xml">RSS</Link>
          </nav>
        </div>
      </div>
      <div className="cabecera">
        <div className="wrap">
          <div className="izq">
            {act ? (
              <p className="ed">Última actualización<b><time dateTime={act}>{fechaRevista(act)}</time></b></p>
            ) : null}
          </div>
          <div className="centro">
            <Link className="logo" href="/" aria-label="calculalo, inicio">calcu<em>lalo</em></Link>
            <p className="lema">Las cuentas de la vida en Argentina, hechas con la norma vigente.</p>
          </div>
          <form className="buscar der" role="search" action="/buscar/" method="get">
            <label className="sr" htmlFor="q-cabecera">Buscar calculadora</label>
            <input id="q-cabecera" name="q" type="search" placeholder="¿Qué querés calcular?" aria-label="Buscar" autoComplete="off" />
            <button type="submit"><IconoBuscar /><span className="sr">Buscar</span></button>
          </form>
        </div>
      </div>
      <nav className="nav-principal" aria-label="Principal">
        <ul>
          <li><Link href="/" aria-current={actual === "portada" ? "page" : undefined}>Portada</Link></li>
          <li><Link href="/noticias/" aria-current={actual === "noticias" ? "page" : undefined}>Noticias</Link></li>
          {cats.map((c) => (
            <li key={c.slug}>
              <Link href={`/${c.slug}/`} aria-current={actual === c.slug ? "page" : undefined}>{c.nombre}</Link>
            </li>
          ))}
          <li className="herr"><Link href="/#calculadoras">Calculadoras</Link></li>
        </ul>
      </nav>
    </header>
  );
}
