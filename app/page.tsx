import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeRevista } from "@/components/home/Revista";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/content";
import { abs } from "@/lib/seo";

const TITLE = "calculalo: noticias y calculadoras para tus cuentas en Argentina";
const DESCRIPTION = "Noticias de sueldo, impuestos, alquileres y precios explicadas con números, y calculadoras con la norma vigente.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "calculalo",
        url: abs("/"),
        inLanguage: "es-AR",
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: abs("/buscar/?q={search_term_string}") },
          "query-input": "required name=search_term_string",
        },
      }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: "calculalo", url: SITE.url, logo: abs("/icon.svg") }} />
      <Header actual="portada" />
      <HomeRevista />
      <Footer />
    </>
  );
}
