import Image from "next/image";
import Link from "next/link";
import { Migas } from "@/components/Migas";
import { SITE, getCalc, relacionadasDe, urlCalc } from "@/lib/content";
import { fechaLargaAR, fechaRevista, hoyISO } from "@/lib/format";
import {
  CATEGORIA_LABEL,
  minutosLectura,
  miniaturaNota,
  relacionadasDeNota,
  urlNota,
  fechaVisible,
  type Nota,
} from "@/lib/noticias";
import { cifrasDeNota, proximoDatoOficial } from "@/lib/noticias-vista";
import { Compartir } from "./Compartir";
import { CuerpoNota } from "./CuerpoNota";
import { VolantaNota } from "./VolantaNota";

const MAS: Record<Nota["categoria"], string> = {
  laboral: "Noticias laborales",
  finanzas: "Noticias de finanzas",
  impuestos: "Noticias de impuestos",
  hogar: "Noticias de hogar y auto",
};

export function NotaCompleta({ nota }: { nota: Nota }) {
  const canonical = `${SITE.url}${urlNota(nota.slug)}`;
  const mins = minutosLectura(nota.cuerpo);
  const calc = getCalc(nota.calculadoraRelacionada.categoria, nota.calculadoraRelacionada.slug);
  const calcs = calc ? [calc, ...relacionadasDe(calc).filter((c) => c.slug !== calc.slug)].slice(0, 3) : [];
  const relacionadas = relacionadasDeNota(nota);
  const cifras = cifrasDeNota(nota);
  const proximo = cifras ? proximoDatoOficial(hoyISO()) : null;
  const migas = [
    { nombre: "Inicio", href: "/" },
    { nombre: "Noticias", href: "/noticias/" },
    { nombre: CATEGORIA_LABEL[nota.categoria], href: `/noticias/?categoria=${nota.categoria}` },
    { nombre: nota.titulo, href: urlNota(nota.slug) },
  ];

  return (
    <div className="wrap pagina-nota">
      <Migas items={migas} />
      <div className="nota-layout">
        <article>
          <header className="nota-cab">
            <VolantaNota nota={nota} />
            <h1>{nota.titulo}</h1>
            <p className="baj">{nota.bajada}</p>
            <p className="meta">
              <span>Por <b>{nota.autor}</b></span>
              {nota.tipo === "actualidad" ? (
                <span>Publicada el <time dateTime={nota.fechaPublicacion}>{fechaLargaAR(nota.fechaPublicacion)}</time></span>
              ) : null}
              <span>Actualizada el <time dateTime={nota.fechaActualizacion}>{fechaLargaAR(nota.fechaActualizacion)}</time></span>
              <span>{mins} min de lectura</span>
            </p>
            <Compartir url={canonical} titulo={nota.titulo} />
            <figure className="figura-destacada">
              <div className="media r16">
                <Image
                  src={nota.imagen.src}
                  alt={nota.imagen.alt}
                  width={1600}
                  height={900}
                  sizes="(min-width:1000px) 58vw, 100vw"
                  priority
                />
              </div>
              <figcaption>
                <span className="epigrafe">{nota.imagen.epigrafe}</span>
                <span className="credito">{nota.imagen.credito}</span>
              </figcaption>
            </figure>
          </header>

          <section className="en-pocas" aria-labelledby="en-pocas">
            <h2 id="en-pocas">En pocas palabras</h2>
            <ol>
              {nota.enPocasPalabras.map((p) => <li key={p}>{p}</li>)}
            </ol>
          </section>

          <CuerpoNota markdown={nota.cuerpo} />

          {nota.faq.length > 0 && (
            <section className="bloque-nota" aria-labelledby="faq-tit">
              <h2 id="faq-tit">Preguntas frecuentes</h2>
              <div className="preguntas">
                {nota.faq.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section className="bloque-nota fuentes-nota" id="fuentes" aria-labelledby="fuentes-tit">
            <h2 id="fuentes-tit">Fuentes</h2>
            <ol>
              {nota.fuentes.map((f) => (
                <li key={f.url + f.titulo}>
                  <a href={f.url} rel="noopener noreferrer" target="_blank">{f.titulo}</a>
                </li>
              ))}
            </ol>
          </section>
        </article>

        {(cifras || proximo || calcs.length > 0) && (
          <aside className="rail-nota" aria-label="Datos y calculadoras de la nota">
            {cifras && (
              <section aria-labelledby="cn-t">
                <div className="rotulo-sec chico"><h2 id="cn-t">Las cifras de la nota</h2></div>
                <div className="cifras-nota">
                  {cifras.cifras.map((f) => (
                    <div key={f.detalle}>
                      <span className="v">{f.valor}</span>
                      <span className="q">{f.detalle}</span>
                    </div>
                  ))}
                  <p className="fte">{cifras.fuente}</p>
                </div>
              </section>
            )}
            {proximo && (
              <section className="proximo" aria-labelledby="px-nota">
                <p className="k" id="px-nota">Próximo dato oficial</p>
                <span className="d"><time dateTime={proximo.hora ? `${proximo.fecha}T${proximo.hora}` : proximo.fecha}>{proximo.cuando}</time></span>
                <p>{proximo.texto}</p>
                <small><a href={proximo.fuenteUrl}>{proximo.fuente}</a></small>
              </section>
            )}
            {calcs.length > 0 && (
              <section className="herr-mod" aria-labelledby="hc-t">
                <p className="k">Calculadoras para esta nota</p>
                <h3 id="hc-t">Seguí con la cuenta</h3>
                <ul className="lista-calc">
                  {calcs.map((c) => (
                    <li key={c.slug}>
                      <Link href={urlCalc(c)}>
                        <span><span className="n">{c.nombre}</span><span className="d">{c.resumen}</span></span>
                        <span className="fl" aria-hidden="true">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}
      </div>

      {relacionadas.length > 0 && (
        <section className="relac-notas" aria-labelledby="rel-tit">
          <div className="rotulo-sec">
            <h2 id="rel-tit">Notas relacionadas</h2>
            <Link className="mas" href={`/noticias/?categoria=${nota.categoria}`}>{MAS[nota.categoria]}</Link>
          </div>
          <div className="grid">
            {relacionadas.map((r) => {
              const rel = getCalc(r.calculadoraRelacionada.categoria, r.calculadoraRelacionada.slug);
              return (
                <article key={r.slug}>
                  <figure className="media r43">
                    <Image src={miniaturaNota(r, "4x3")} alt={r.imagen.alt} width={800} height={600} sizes="(min-width:700px) 30vw, 104px" />
                  </figure>
                  <div>
                    <VolantaNota nota={r} />
                    <h3 className="tit"><Link href={urlNota(r.slug)}>{r.titulo}</Link></h3>
                    <p className="firma"><time dateTime={fechaVisible(r)}>{fechaRevista(fechaVisible(r))}</time> · {minutosLectura(r.cuerpo)} min</p>
                    {rel && <Link className="enlace-calc" href={urlCalc(rel)}>{rel.nombre}</Link>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
