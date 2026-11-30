import Image from "next/image";
import Link from "next/link";
import { AguinaldoMomento } from "@/components/home/AguinaldoMomento";
import { AGENDA_AYUDA } from "@/lib/agenda";
import {
  CATEGORIAS,
  calcsDe,
  destacadas,
  getCalc,
  urlCalc,
  type Calculadora,
  type Categoria,
  type CategoriaSlug,
} from "@/lib/content";
import { pAguinaldo } from "@/lib/params";
import { fechaRevista, hoyISO, partesFecha } from "@/lib/format";
import {
  CATEGORIA_LABEL,
  TIPO_LABEL,
  fechaVisible,
  getNotasPublicadas,
  minutosLectura,
  miniaturaNota,
  urlNota,
  type Nota,
} from "@/lib/noticias";
import {
  CIFRAS_HOY,
  CUENTAS_FIN_DE_ANO,
  agendaFinDeAno,
  armarHome,
  cifraPorId,
  fichasFinDeAno,
  guiasPublicadas,
  notasDeCategoria,
} from "@/lib/revista";

const ORDEN: CategoriaSlug[] = ["laboral", "finanzas", "impuestos", "hogar"];
const ANTES_BANDA = new Set<CategoriaSlug>(["laboral"]);
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const MAS: Record<CategoriaSlug, string> = {
  laboral: "Noticias laborales",
  finanzas: "Noticias de finanzas",
  impuestos: "Noticias de impuestos",
  hogar: "Noticias de hogar y auto",
};

function tituloCalcs(cat: Categoria): string {
  if (cat.slug === "laboral") return "Calculadoras laborales";
  if (cat.slug === "finanzas") return "Calculadoras de finanzas";
  if (cat.slug === "impuestos") return "Calculadoras de impuestos";
  return `Calculadoras de ${cat.nombre.toLowerCase()}`;
}

function Volanta({ nota }: { nota: Nota }) {
  return (
    <p className="vol">
      {TIPO_LABEL[nota.tipo]} <span className="t">· {CATEGORIA_LABEL[nota.categoria]}</span>
    </p>
  );
}

function Foto({
  nota,
  variante,
  ratio,
  priority = false,
  sizes,
  decorativa = false,
}: {
  nota: Nota;
  variante: "16x9" | "4x3" | "1x1";
  ratio: "16" | "43" | "11";
  priority?: boolean;
  sizes: string;
  decorativa?: boolean;
}) {
  const src = variante === "16x9" ? nota.imagen.src : miniaturaNota(nota, variante === "1x1" ? "1x1" : "4x3");
  const [width, height] = variante === "16x9" ? [1600, 900] : variante === "1x1" ? [800, 800] : [800, 600];
  return (
    <div className={`media r${ratio}`}>
      <Image
        src={src}
        alt={decorativa ? "" : nota.imagen.alt}
        width={width}
        height={height}
        sizes={sizes}
        preload={priority || undefined}
        fetchPriority={priority ? "high" : undefined}
      />
    </div>
  );
}

function EnlaceCalc({ nota }: { nota: Nota }) {
  const calc = getCalc(nota.calculadoraRelacionada.categoria, nota.calculadoraRelacionada.slug);
  if (!calc) return null;
  return <Link className="enlace-calc" href={urlCalc(calc)}>{calc.nombre}</Link>;
}

function Firma({ nota, completa = false }: { nota: Nota; completa?: boolean }) {
  const iso = fechaVisible(nota);
  const mins = minutosLectura(nota.cuerpo);
  return (
    <p className="firma">
      {completa ? <><b>{nota.autor}</b>{" · "}</> : null}
      <time dateTime={iso}>{fechaRevista(iso)}</time>
      {" · "}
      {completa ? `${mins} min de lectura` : `${mins} min`}
    </p>
  );
}

function Cifras() {
  if (CIFRAS_HOY.length === 0) return null;
  return (
    <section className="cifras" aria-labelledby="cif">
      <div className="wrap">
        <h2 id="cif">Cifras de hoy</h2>
        <ul>
          {CIFRAS_HOY.map((c) => (
            <li key={c.id}>
              <span className="v">{c.valor}</span>
              <span className="q">{c.detalle}</span>
              <Link href={c.href}>{c.enlace}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function NotaPrincipal({ nota }: { nota: Nota }) {
  const calc = getCalc(nota.calculadoraRelacionada.categoria, nota.calculadoraRelacionada.slug);
  return (
    <article className="ppal">
      <Volanta nota={nota} />
      <h2 className="tit"><Link href={urlNota(nota.slug)}>{nota.titulo}</Link></h2>
      <p className="baj">{nota.bajada}</p>
      <Firma nota={nota} completa />
      <figure>
        <Foto nota={nota} variante="16x9" ratio="16" priority sizes="(min-width: 900px) 800px, 100vw" />
        <figcaption className="epi">{nota.imagen.epigrafe}</figcaption>
      </figure>
      {calc ? (
        <Link className="cuenta-nota" href={urlCalc(calc)}>
          <span>
            <span className="k">La cuenta de esta nota</span>
            <span className="n">{calc.nombre}</span>
            <span className="d">{calc.resumen}</span>
          </span>
          <span className="ir" aria-hidden="true">Calcular</span>
        </Link>
      ) : null}
    </article>
  );
}

function Costado({ notas }: { notas: Nota[] }) {
  if (notas.length === 0) return null;
  const [lead, ...breves] = notas;
  return (
    <aside className="costado" aria-label="Más noticias">
      <article className="sec-nota">
        <Foto nota={lead} variante="16x9" ratio="16" sizes="(min-width: 900px) 360px, 100vw" />
        <Volanta nota={lead} />
        <h3 className="tit"><Link href={urlNota(lead.slug)}>{lead.titulo}</Link></h3>
        <Firma nota={lead} />
        <EnlaceCalc nota={lead} />
      </article>
      {breves.length > 0 && (
        <ul className="breves">
          {breves.map((n, i) => (
            <li key={n.slug} className={i === 0 ? "mini" : undefined}>
              <div>
                <Volanta nota={n} />
                <h3 className="tit"><Link href={urlNota(n.slug)}>{n.titulo}</Link></h3>
                <EnlaceCalc nota={n} />
              </div>
              {i === 0 ? <Foto nota={n} variante="4x3" ratio="43" sizes="104px" decorativa /> : null}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

function LoUltimo({ notas, hoy }: { notas: Nota[]; hoy: string }) {
  if (notas.length === 0) return null;
  return (
    <section aria-labelledby="ult-t">
      <div className="rotulo-sec">
        <h2 id="ult-t">Lo último</h2>
        <Link className="mas" href="/noticias/">Todas las noticias</Link>
      </div>
      <ol className="rio">
        {notas.map((n) => {
          const iso = fechaVisible(n);
          const f = partesFecha(iso, hoy);
          return (
            <li key={n.slug}>
              <time dateTime={iso}>{f.diaMes}<span>{f.detalle}</span></time>
              <div className="f">
                <div>
                  <Volanta nota={n} />
                  <h3 className="tit"><Link href={urlNota(n.slug)}>{n.titulo}</Link></h3>
                  <p className="baj">{n.bajada}</p>
                  <EnlaceCalc nota={n} />
                </div>
                <Foto nota={n} variante="4x3" ratio="43" sizes="160px" decorativa />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Destacadas() {
  const items = destacadas();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="dest-t">
      <div className="rotulo-sec chico"><h2 id="dest-t">Destacadas</h2></div>
      <ol className="leidas">
        {items.map((c) => (
          <li key={c.slug}>
            <div>
              <p className="vol">{CATEGORIA_LABEL[c.categoria]}</p>
              <h3 className="tit"><Link href={urlCalc(c)}>{c.nombre}</Link></h3>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function AsideCalcs({ cat, calcs }: { cat: Categoria; calcs: Calculadora[] }) {
  if (calcs.length === 0) return null;
  if (calcs.length === 1) {
    const c = calcs[0];
    return (
      <aside className="herr-mod" aria-labelledby={`hc-${cat.slug}`}>
        <p className="k">Calculadora de la sección</p>
        <h3 id={`hc-${cat.slug}`}>{c.nombre}</h3>
        <p>{c.resumen}</p>
        <Link className="boton" href={urlCalc(c)}>Abrir la calculadora</Link>
      </aside>
    );
  }
  const compacta = calcs.length > 6;
  return (
    <aside className="herr-mod" aria-labelledby={`hc-${cat.slug}`}>
      <p className="k">{calcs.length} calculadoras</p>
      <h3 id={`hc-${cat.slug}`}>{tituloCalcs(cat)}</h3>
      <ul className={compacta ? "lista-calc compacta" : "lista-calc"}>
        {calcs.map((c) => (
          <li key={c.slug}>
            <Link href={urlCalc(c)}>
              <span>
                <span className="n">{c.nombre}</span>
                {compacta ? null : <span className="d">{c.resumen}</span>}
              </span>
              <span className="fl" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function Lead({ nota }: { nota: Nota }) {
  return (
    <article className="lead">
      <Foto nota={nota} variante="16x9" ratio="16" sizes="(min-width: 900px) 420px, 100vw" />
      <Volanta nota={nota} />
      <h3 className="tit"><Link href={urlNota(nota.slug)}>{nota.titulo}</Link></h3>
      <p className="baj">{nota.bajada}</p>
      <Firma nota={nota} completa />
      <EnlaceCalc nota={nota} />
    </article>
  );
}

function LeadUno({ nota }: { nota: Nota }) {
  return (
    <article className="lead">
      <Foto nota={nota} variante="16x9" ratio="16" sizes="(min-width: 700px) 46vw, 100vw" />
      <div>
        <Volanta nota={nota} />
        <h3 className="tit"><Link href={urlNota(nota.slug)}>{nota.titulo}</Link></h3>
        <p className="baj">{nota.bajada}</p>
        <Firma nota={nota} completa />
        <EnlaceCalc nota={nota} />
      </div>
    </article>
  );
}

function SeccionTema({ cat, notas }: { cat: Categoria; notas: Nota[] }) {
  const calcs = calcsDe(cat.slug);
  if (notas.length === 0 && calcs.length === 0) return null;
  const [lead, ...resto] = notas;
  const varias = resto.length > 0;
  return (
    <section className="seccion-mag" aria-labelledby={`tema-${cat.slug}`}>
      <div className="rotulo-sec">
        <h2 id={`tema-${cat.slug}`}><Link href={`/${cat.slug}/`}>{cat.nombre}</Link></h2>
        {notas.length > 0 ? <Link className="mas" href={`/noticias/?categoria=${cat.slug}`}>{MAS[cat.slug]}</Link> : null}
      </div>
      <div className={varias ? "tema" : "tema-uno"}>
        {lead ? (varias ? <Lead nota={lead} /> : <LeadUno nota={lead} />) : null}
        {varias ? (
          <div className="col2">
            {resto.slice(0, 3).map((n) => (
              <article key={n.slug} className="con-img">
                <div>
                  <Volanta nota={n} />
                  <h3 className="tit"><Link href={urlNota(n.slug)}>{n.titulo}</Link></h3>
                  <EnlaceCalc nota={n} />
                </div>
                <Foto nota={n} variante="4x3" ratio="43" sizes="104px" decorativa />
              </article>
            ))}
          </div>
        ) : null}
        <AsideCalcs cat={cat} calcs={calcs} />
      </div>
    </section>
  );
}

function Banda({ hoy }: { hoy: string }) {
  const fechas = agendaFinDeAno(hoy);
  const fichas = fichasFinDeAno();
  if (fichas.length === 0 && fechas.length === 0) return null;
  return (
    <section className="banda-h" id="calculadoras" aria-labelledby="fin-t">
      <div className="wrap">
        <div>
          <p className="k">{CUENTAS_FIN_DE_ANO.kicker}</p>
          <h2 id="fin-t">{CUENTAS_FIN_DE_ANO.titulo}</h2>
          <p className="i">{CUENTAS_FIN_DE_ANO.intro}</p>
          {fechas.length > 0 ? (
            <div className="fechas-banda">
              <ol>
                {fechas.map((item) => {
                  const [, m, d] = item.fecha.split("-");
                  return (
                    <li key={item.fecha}>
                      <time className="d" dateTime={item.fecha}>{Number(d)}<small>{MESES[Number(m) - 1]}</small></time>
                      <p>{item.texto}</p>
                    </li>
                  );
                })}
              </ol>
              <p className="fuente">{AGENDA_AYUDA}</p>
            </div>
          ) : null}
        </div>
        {fichas.length > 0 ? (
          <ul className="fichas">
            {fichas.map((f) => (
              <li key={`${f.calc.categoria}-${f.calc.slug}`}>
                <Link href={urlCalc(f.calc)}>
                  {f.cuando ? <span className="cuando">{f.cuando}</span> : null}
                  <span className="n">{f.calc.nombre}</span>
                  <span className="d">{f.calc.resumen}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function Guias({ notas }: { notas: Nota[] }) {
  if (notas.length === 0) return null;
  return (
    <section className="seccion-mag" aria-labelledby="gui-t">
      <div className="rotulo-sec">
        <h2 id="gui-t">Guías para entender la cuenta</h2>
        <Link className="mas" href="/noticias/?tipo=guia">Todas las guías</Link>
      </div>
      <div className="guias">
        {notas.map((n) => {
          const calc = getCalc(n.calculadoraRelacionada.categoria, n.calculadoraRelacionada.slug);
          const mins = minutosLectura(n.cuerpo);
          return (
            <article className="guia" key={n.slug}>
              <Foto nota={n} variante="1x1" ratio="11" sizes="(min-width: 600px) 200px, 104px" />
              <div>
                <Volanta nota={n} />
                <h3 className="tit"><Link href={urlNota(n.slug)}>{n.titulo}</Link></h3>
                <p className="baj">{n.bajada}</p>
                <div className="acc">
                  {calc ? <Link className="boton" href={urlCalc(calc)}>{calc.nombre}</Link> : null}
                  <Link className="boton borde" href={urlNota(n.slug)}>Leer la guía · {mins} min</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function HomeRevista() {
  const notas = getNotasPublicadas();
  const { principal, costado, ultimas } = armarHome(notas);
  const hoy = hoyISO();
  const secciones = ORDEN
    .map((slug) => CATEGORIAS.find((c) => c.slug === slug))
    .filter((c): c is Categoria => !!c);
  const antes = secciones.filter((c) => ANTES_BANDA.has(c.slug));
  const despues = secciones.filter((c) => !ANTES_BANDA.has(c.slug));

  return (
    <main id="contenido" className="mag">
      <h1 className="sr">calculalo: noticias y calculadoras para tus cuentas en Argentina</h1>
      <Cifras />
      <div className="wrap">
        {principal ? (
          <div className="portada-mag">
            <NotaPrincipal nota={principal} />
            <Costado notas={costado} />
          </div>
        ) : null}
        <div className="ult">
          <LoUltimo notas={ultimas} hoy={hoy} />
          <aside className="rail" aria-label="Destacadas y calculadora del momento">
            <Destacadas />
            {getCalc("laboral", "aguinaldo") ? <AguinaldoMomento vence={cifraPorId("aguinaldo")?.valor} params={pAguinaldo} /> : null}
          </aside>
        </div>
        {antes.map((cat) => (
          <SeccionTema key={cat.slug} cat={cat} notas={notasDeCategoria(notas, cat.slug)} />
        ))}
      </div>
      <Banda hoy={hoy} />
      <div className="wrap">
        {despues.map((cat) => (
          <SeccionTema key={cat.slug} cat={cat} notas={notasDeCategoria(notas, cat.slug)} />
        ))}
        <Guias notas={guiasPublicadas(notas)} />
      </div>
    </main>
  );
}
