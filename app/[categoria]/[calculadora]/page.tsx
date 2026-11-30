import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { Migas } from "@/components/Migas";
import { Fuentes } from "@/components/Fuentes";
import { Prosa } from "@/components/Prosa";
import SueldoNeto from "@/components/calcs/SueldoNeto";
import Aguinaldo from "@/components/calcs/Aguinaldo";
import Indemnizacion from "@/components/calcs/Indemnizacion";
import Ganancias from "@/components/calcs/Ganancias";
import Monotributo from "@/components/calcs/Monotributo";
import Iva from "@/components/calcs/Iva";
import Autonomos from "@/components/calcs/Autonomos";
import ActualizacionAlquiler from "@/components/calcs/ActualizacionAlquiler";
import CuotasOContado from "@/components/calcs/CuotasOContado";
import DolarTarjeta from "@/components/calcs/DolarTarjeta";
import PlazoFijo from "@/components/calcs/PlazoFijo";
import Inflacion from "@/components/calcs/Inflacion";
import RendimientoBilleteras from "@/components/calcs/RendimientoBilleteras";
import Prestamos from "@/components/calcs/Prestamos";
import Combustible from "@/components/calcs/Combustible";
import Vacaciones from "@/components/calcs/Vacaciones";
import HorasExtras from "@/components/calcs/HorasExtras";
import LiquidacionFinal from "@/components/calcs/LiquidacionFinal";
import CostoLaboral from "@/components/calcs/CostoLaboral";
import CasasParticulares from "@/components/calcs/CasasParticulares";
import AsignacionesFamiliares from "@/components/calcs/AsignacionesFamiliares";
import CostoAlquilar from "@/components/calcs/CostoAlquilar";
import RetencionGanancias from "@/components/calcs/RetencionGanancias";
import { CALCULADORAS, SITE, getCalc, getCategoria, relacionadasDe, urlCalc, type CalcSlug } from "@/lib/content";
import { EJEMPLOS } from "@/lib/ejemplos";
import { PROCEDENCIA } from "@/lib/data";
import { fechaAR, fechaRevista, hoyISO } from "@/lib/format";
import { cifrasDeCuenta, guiaDe, normaDe, notasDeCalculadora, vencimientoDe } from "@/lib/calc-pagina";
import { CATEGORIA_LABEL, TIPO_LABEL, fechaVisible, minutosLectura, miniaturaNota, urlNota, type Nota } from "@/lib/noticias";
import { breadcrumb, dateModifiedDe, faqPage, webApp } from "@/lib/seo";

const COMPONENTES: Partial<Record<CalcSlug, () => React.JSX.Element>> = {
  "sueldo-neto": SueldoNeto, aguinaldo: Aguinaldo, indemnizacion: Indemnizacion, ganancias: Ganancias, "retencion-ganancias": RetencionGanancias, monotributo: Monotributo, iva: Iva, autonomos: Autonomos,
  "actualizacion-alquiler": ActualizacionAlquiler, "costo-alquilar": CostoAlquilar, "cuotas-o-contado": CuotasOContado, "dolar-tarjeta": DolarTarjeta,
  "plazo-fijo": PlazoFijo, inflacion: Inflacion, "rendimiento-billeteras": RendimientoBilleteras, prestamos: Prestamos,
  combustible: Combustible, vacaciones: Vacaciones, "horas-extras": HorasExtras, "liquidacion-final": LiquidacionFinal,
  "costo-laboral": CostoLaboral, "casas-particulares": CasasParticulares, "asignaciones-familiares": AsignacionesFamiliares,
};

const MAS: Record<string, string> = {
  laboral: "Noticias laborales",
  finanzas: "Noticias de finanzas",
  impuestos: "Noticias de impuestos",
  hogar: "Noticias de hogar y auto",
};

export const dynamicParams = false;
export const generateStaticParams = () => CALCULADORAS.map((c) => ({ categoria: c.categoria, calculadora: c.slug }));

type P = { params: Promise<{ categoria: string; calculadora: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { categoria, calculadora } = await params;
  const c = getCalc(categoria, calculadora);
  if (!c) return {};
  return { title: { absolute: c.title }, description: c.description, alternates: { canonical: urlCalc(c) }, openGraph: { title: c.title, description: c.description, url: urlCalc(c), type: "website" } };
}

function FotoNota({ nota }: { nota: Nota }) {
  const src = miniaturaNota(nota, "4x3");
  return (
    <div className="media r43">
      <Image src={src} alt={nota.imagen.alt} width={800} height={600} sizes="(min-width: 700px) 30vw, 104px" />
    </div>
  );
}

export default async function CalcPage({ params }: P) {
  const { categoria, calculadora } = await params;
  const c = getCalc(categoria, calculadora);
  const cat = getCategoria(categoria);
  if (!c || !cat) notFound();
  const Calc = COMPONENTES[c.slug];
  const ej = EJEMPLOS[c.slug];
  if (!Calc || !ej) notFound();
  const migas = [{ nombre: "Inicio", href: "/" }, { nombre: cat.nombre, href: `/${cat.slug}/` }, { nombre: c.nombre, href: urlCalc(c) }];
  const descargo = c.descargo ?? cat.descargo ?? SITE.descargo;
  const actualizada = dateModifiedDe(c);
  const norma = normaDe(c.slug);
  const cifras = cifrasDeCuenta(c.slug);
  const guia = guiaDe(c.slug);
  const vencimiento = vencimientoDe(c.slug, hoyISO());
  const notas = notasDeCalculadora(c.slug, c.categoria, guia?.slug);
  const relacionadas = relacionadasDe(c);
  return (
    <>
      <JsonLd data={webApp(c)} />
      <JsonLd data={faqPage(c.faq)} />
      <JsonLd data={breadcrumb(migas)} />
      <Header actual={cat.slug} />
      <main id="contenido" className="pagina-calc">
        <div className="wrap">
          <Migas items={migas} />
          <header className="cab-calc">
            <p className="k">Calculadora · {cat.nombre}</p>
            <h1>{c.h1}</h1>
            <ul className="sello">
              <li>Actualizada el <b><time dateTime={actualizada}>{fechaAR(actualizada)}</time></b></li>
              {norma && <li>Norma: <b>{norma}</b></li>}
              <li><a href="#fuentes">Fuentes y vigencia</a></li>
            </ul>
            <div className="intro"><Prosa>{c.intro}</Prosa></div>
          </header>

          <div className={guia || vencimiento ? "app-calc con-contexto" : "app-calc"}>
            <section className="tablero" aria-label={`Calculadora de ${c.nombre}`}>
              <Calc />
              <p className="descargo">{descargo}</p>
            </section>
            {(guia || vencimiento) && (
              <aside className="contexto" aria-label="Contexto de la cuenta">
                {vencimiento && (
                  <div className="reloj">
                    <p className="k">{vencimiento.norma}</p>
                    <span className="d">{vencimiento.cantidad}</span>
                    <p>{vencimiento.cuando}</p>
                    <small>{vencimiento.nota}</small>
                  </div>
                )}
                {guia && (
                  <article className="ctx-nota">
                    <p className="vol">{TIPO_LABEL[guia.tipo]} <span className="t">· {CATEGORIA_LABEL[guia.categoria]}</span></p>
                    <FotoNota nota={guia} />
                    <h2 className="tit"><Link href={urlNota(guia.slug)}>{guia.titulo}</Link></h2>
                    <p className="k2">En pocas palabras</p>
                    <ol className="ppp">
                      {guia.enPocasPalabras.map((linea) => <li key={linea}>{linea}</li>)}
                    </ol>
                    <p className="firma">
                      <b>{guia.autor}</b>
                      {" · "}
                      <time dateTime={fechaVisible(guia)}>{fechaRevista(fechaVisible(guia))}</time>
                      {" · "}
                      {minutosLectura(guia.cuerpo)} min
                      {" · "}
                      <Link href={urlNota(guia.slug)}>Leer la guía</Link>
                    </p>
                  </article>
                )}
              </aside>
            )}
          </div>

          {cifras.length > 0 && (
            <section className="cifras-c" aria-label="Valores que usa la cuenta">
              {cifras.map((f) => (
                <div key={`${f.valor}-${f.detalle}`}>
                  <span className="v">{f.valor}</span>
                  <span className="q">{f.detalle}</span>
                  <span className="n">{f.norma}</span>
                </div>
              ))}
            </section>
          )}

          {notas.length > 0 && (
            <section className="en-noticias" aria-labelledby="not-t">
              <div className="rotulo-sec">
                <h2 id="not-t">Noticias relacionadas</h2>
                <Link className="mas" href={`/noticias/?categoria=${cat.slug}`}>{MAS[cat.slug]}</Link>
              </div>
              <div className="grid">
                {notas.map((n) => (
                  <article key={n.slug}>
                    <FotoNota nota={n} />
                    <div>
                      <p className="vol">{TIPO_LABEL[n.tipo]} <span className="t">· {CATEGORIA_LABEL[n.categoria]}</span></p>
                      <h3 className="tit"><Link href={urlNota(n.slug)}>{n.titulo}</Link></h3>
                      <p className="firma"><time dateTime={fechaVisible(n)}>{fechaRevista(fechaVisible(n))}</time> · {minutosLectura(n.cuerpo)} min</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <div className="cuerpo-c">
            <div>
              <section className="bloque" aria-labelledby="como">
                <h2 id="como">Cómo se calcula</h2>
                <p className="formula">{c.formula}</p>
                <p className="aviso">{ej.aviso}</p>
                {ej.ejemplo && (<><h3>Ejemplo</h3><p>{ej.ejemplo}</p></>)}
              </section>
              <section className="bloque preguntas" aria-labelledby="pf">
                <h2 id="pf">Preguntas frecuentes</h2>
                {c.faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
              </section>
              <div className="bloque">
                <Fuentes sets={ej.procedencia.map((k) => PROCEDENCIA[k])} />
              </div>
            </div>
            <aside className="rail-c">
              <section className="herr-mod" aria-labelledby="sg-t">
                <p className="k">Seguí con la cuenta</p>
                <h3 id="sg-t">Calculadoras relacionadas</h3>
                {relacionadas.length > 0 && (
                  <ul className="lista-calc">
                    {relacionadas.map((x) => (
                      <li key={x.slug}>
                        <Link href={urlCalc(x)}>
                          <span><span className="n">{x.nombre}</span><span className="d">{x.resumen}</span></span>
                          <span className="fl" aria-hidden="true">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <p><Link href={`/${cat.slug}/`}>Todas las de {cat.nombre.toLowerCase()}</Link></p>
              </section>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
