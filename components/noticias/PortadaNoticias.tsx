import Image from "next/image";
import Link from "next/link";
import { Migas } from "@/components/Migas";
import { getCalc, urlCalc } from "@/lib/content";
import { fechaMastil, fechaRevista, hoyISO } from "@/lib/format";
import {
  CATEGORIA_LABEL,
  filtrarNotas,
  getNotasPublicadas,
  minutosLectura,
  miniaturaNota,
  paginasListado,
  PAGE_SIZE_LISTADO,
  partirPortada,
  sliceListado,
  urlNota,
  urlPortada,
  fechaVisible,
  type FiltroNoticias,
  type Nota,
} from "@/lib/noticias";
import { agruparPorDia, notasDestacadas, proximoDatoOficial } from "@/lib/noticias-vista";
import { PORTADA_NOTICIAS } from "@/lib/seo";
import { Agenda } from "./Agenda";
import { Filtros } from "./Filtros";
import { VolantaNota } from "./VolantaNota";

function Foto({ nota, ratio, sizes, priority = false, decorativa = false }: { nota: Nota; ratio: "16" | "43" | "11"; sizes: string; priority?: boolean; decorativa?: boolean }) {
  const src = ratio === "16" ? nota.imagen.src : miniaturaNota(nota, ratio === "11" ? "1x1" : "4x3");
  const ancho = ratio === "16" ? 1600 : 800;
  const alto = ratio === "16" ? 900 : ratio === "11" ? 800 : 600;
  return (
    <figure className={`media r${ratio}`}>
      <Image src={src} alt={decorativa ? "" : nota.imagen.alt} width={ancho} height={alto} sizes={sizes} priority={priority} />
    </figure>
  );
}

function EnlaceCalc({ nota }: { nota: Nota }) {
  const calc = getCalc(nota.calculadoraRelacionada.categoria, nota.calculadoraRelacionada.slug);
  if (!calc) return null;
  return <Link className="enlace-calc" href={urlCalc(calc)}>{calc.nombre}</Link>;
}

function Firma({ nota, lectura = false }: { nota: Nota; lectura?: boolean }) {
  const iso = fechaVisible(nota);
  return (
    <p className="firma">
      {nota.tipo === "guia" ? <>Actualizada el </> : null}
      <time dateTime={iso}>{fechaRevista(iso)}</time>
      {" · "}
      {minutosLectura(nota.cuerpo)} min{lectura ? " de lectura" : ""}
    </p>
  );
}

function NotaItem({ nota }: { nota: Nota }) {
  return (
    <article className="nota-item" data-nota data-cat={nota.categoria} data-tipo={nota.tipo}>
      <div>
        <VolantaNota nota={nota} />
        <h3 className="tit"><Link href={urlNota(nota.slug)}>{nota.titulo}</Link></h3>
        <p className="baj">{nota.bajada}</p>
        <Firma nota={nota} />
        <EnlaceCalc nota={nota} />
      </div>
      <Foto nota={nota} ratio="43" sizes="(min-width:700px) 220px, 112px" />
    </article>
  );
}

function Paginacion({ pagina, totalPaginas, totalNotas, mostradas, filtro }: { pagina: number; totalPaginas: number; totalNotas: number; mostradas: number; filtro: FiltroNoticias }) {
  if (totalPaginas <= 1 || totalNotas === 0) return null;
  const desde = (pagina - 1) * PAGE_SIZE_LISTADO + 1;
  const hasta = desde + mostradas - 1;
  const nums = Array.from({ length: totalPaginas }, (_, i) => i + 1);
  return (
    <nav className="paginas" aria-label="Paginación">
      <span className="info">Notas {desde} a {hasta} de {totalNotas}</span>
      <ol>
        {nums.map((n) => (
          <li key={n}>
            {n === pagina ? <span className="act" aria-current="page">{n}</span> : <Link href={urlPortada(n, filtro)}>{n}</Link>}
          </li>
        ))}
        {pagina < totalPaginas && (
          <li><Link href={urlPortada(pagina + 1, filtro)}>Anteriores <span aria-hidden="true">→</span></Link></li>
        )}
      </ol>
    </nav>
  );
}

export function PortadaNoticias({ pagina, filtro }: { pagina: number; filtro: FiltroNoticias }) {
  const hoy = hoyISO();
  const publicadas = getNotasPublicadas();
  const filtradas = filtrarNotas(publicadas, filtro);
  const vacioTotal = publicadas.length === 0;
  const vacioFiltro = !vacioTotal && filtradas.length === 0;
  const { tapa, destacadas, listado } = partirPortada(filtradas);
  const totalPaginas = paginasListado(listado.length);
  const paginaSegura = Math.min(Math.max(1, pagina), Math.max(1, totalPaginas || 1));
  const listadoPagina = sliceListado(listado, paginaSegura);
  const esPagina1 = paginaSegura === 1;
  const hayFiltro = Boolean(filtro.categoria || filtro.tipo);
  const grupos = agruparPorDia(listadoPagina);
  const destacadasRail = notasDestacadas(filtradas);
  const guias = (filtro.tipo === "actualidad" ? [] : getNotasPublicadas().filter((n) => n.tipo === "guia" && (!filtro.categoria || n.categoria === filtro.categoria)));
  const proximo = proximoDatoOficial(hoy);
  const calcTapa = tapa ? getCalc(tapa.calculadoraRelacionada.categoria, tapa.calculadoraRelacionada.slug) : undefined;
  const migas = esPagina1
    ? [{ nombre: "Inicio", href: "/" }, { nombre: "Noticias", href: "/noticias/" }]
    : [{ nombre: "Inicio", href: "/" }, { nombre: "Noticias", href: "/noticias/" }, { nombre: `Página ${paginaSegura}`, href: urlPortada(paginaSegura, filtro) }];

  return (
    <div className="wrap sec-not">
      <Migas items={migas} />
      <header className="port-cab">
        <h1>{esPagina1 ? "Noticias" : `Noticias, página ${paginaSegura}`}</h1>
        <p className="baj">{esPagina1 ? PORTADA_NOTICIAS.description : "Más notas y guías, con los números vigentes."}</p>
        {esPagina1 && <Filtros filtro={filtro} />}
      </header>

      {esPagina1 && tapa && (
        <div className="portada-mag">
          <article className="ppal" data-nota data-cat={tapa.categoria} data-tipo={tapa.tipo}>
            <VolantaNota nota={tapa} />
            <h2 className="tit"><Link href={urlNota(tapa.slug)}>{tapa.titulo}</Link></h2>
            <p className="baj">{tapa.bajada}</p>
            <p className="firma">
              <b>{tapa.autor}</b>
              {" · "}
              <time dateTime={fechaVisible(tapa)}>{fechaRevista(fechaVisible(tapa))}</time>
              {" · "}
              {minutosLectura(tapa.cuerpo)} min de lectura
            </p>
            <Foto nota={tapa} ratio="16" sizes="(min-width:900px) 60vw, 100vw" priority />
            {calcTapa && (
              <Link className="cuenta-nota" href={urlCalc(calcTapa)}>
                <span>
                  <span className="k">La cuenta de esta nota</span>
                  <span className="n">{calcTapa.nombre}</span>
                  <span className="d">{calcTapa.resumen}</span>
                </span>
                <span className="ir">Calcular</span>
              </Link>
            )}
          </article>
          {destacadas.length > 0 && (
            <aside className="costado" aria-label="Otras notas">
              {destacadas[0] && (
                <article className="sec-nota" data-nota data-cat={destacadas[0].categoria} data-tipo={destacadas[0].tipo}>
                  <Foto nota={destacadas[0]} ratio="16" sizes="(min-width:900px) 30vw, 100vw" />
                  <VolantaNota nota={destacadas[0]} />
                  <h3 className="tit"><Link href={urlNota(destacadas[0].slug)}>{destacadas[0].titulo}</Link></h3>
                  <Firma nota={destacadas[0]} />
                  <EnlaceCalc nota={destacadas[0]} />
                </article>
              )}
              {destacadas[1] && (
                <ul className="breves">
                  <li className="mini" data-nota data-cat={destacadas[1].categoria} data-tipo={destacadas[1].tipo}>
                    <div>
                      <VolantaNota nota={destacadas[1]} />
                      <h3 className="tit"><Link href={urlNota(destacadas[1].slug)}>{destacadas[1].titulo}</Link></h3>
                      <Firma nota={destacadas[1]} />
                      <EnlaceCalc nota={destacadas[1]} />
                    </div>
                    <Foto nota={destacadas[1]} ratio="43" sizes="104px" />
                  </li>
                </ul>
              )}
            </aside>
          )}
        </div>
      )}

      <div className="ult">
        <div>
          {vacioTotal && <p className="noticias-vacio">Todavía no hay notas publicadas.</p>}
          {vacioFiltro && <p className="noticias-vacio">No hay notas con estos filtros.</p>}

          {grupos.length > 0 && (
            <section aria-labelledby="arch-t">
              <div className="rotulo-sec">
                <h2 id="arch-t">Últimas notas, por día</h2>
                {totalPaginas > 1 && <span className="mas">Página {paginaSegura} de {totalPaginas}</span>}
              </div>
              {grupos.map((g) => (
                <section className="dia-grupo" key={g.iso} aria-labelledby={`dia-${g.iso}`}>
                  <h3 id={`dia-${g.iso}`}>
                    <time dateTime={g.iso}>{fechaMastil(g.iso)}</time>
                    <span>{g.notas.length === 1 ? "1 nota" : `${g.notas.length} notas`}</span>
                  </h3>
                  {g.notas.map((n) => <NotaItem key={n.slug} nota={n} />)}
                </section>
              ))}
              <Paginacion pagina={paginaSegura} totalPaginas={totalPaginas} totalNotas={listado.length} mostradas={listadoPagina.length} filtro={filtro} />
            </section>
          )}

          {hayFiltro && esPagina1 && !vacioTotal && (
            <p className="ayuda-filtro"><Link href="/noticias/">Ver todas las notas</Link></p>
          )}
        </div>

        {esPagina1 && !vacioTotal && (
          <div className="rail">
            {destacadasRail.length > 0 && (
              <section aria-labelledby="dest-not">
                <div className="rotulo-sec chico"><h2 id="dest-not">Destacadas</h2></div>
                <ol className="leidas">
                  {destacadasRail.map((n) => (
                    <li key={n.slug}>
                      <div>
                        <p className="vol">{CATEGORIA_LABEL[n.categoria]}</p>
                        <h3 className="tit"><Link href={urlNota(n.slug)}>{n.titulo}</Link></h3>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {proximo && (
              <section className="proximo" aria-labelledby="px-t">
                <p className="k" id="px-t">Próximo dato oficial</p>
                <span className="d"><time dateTime={proximo.hora ? `${proximo.fecha}T${proximo.hora}` : proximo.fecha}>{proximo.cuando}</time></span>
                <p>{proximo.texto}</p>
                <small><a href={proximo.fuenteUrl}>{proximo.fuente}</a></small>
              </section>
            )}
            <Agenda hoy={hoy} />
            {guias.length > 0 && (
              <section className="guias-not" aria-labelledby="guias-t">
                <div className="rotulo-sec chico"><h2 id="guias-t">Guías</h2></div>
                {guias.map((n) => (
                  <article key={n.slug}>
                    <Foto nota={n} ratio="11" sizes="88px" />
                    <div>
                      <VolantaNota nota={n} />
                      <h3 className="tit"><Link href={urlNota(n.slug)}>{n.titulo}</Link></h3>
                      <EnlaceCalc nota={n} />
                    </div>
                  </article>
                ))}
              </section>
            )}
            <p className="rss-not">Seguí las notas nuevas por <Link href="/noticias/rss.xml">RSS</Link>.</p>
          </div>
        )}
      </div>
    </div>
  );
}
