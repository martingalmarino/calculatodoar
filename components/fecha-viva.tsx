"use client";

import { AGENDA_AYUDA, agendaFinDeAno } from "@/lib/agenda";
import { diaYMesCorto, diasEntre, etiquetaDias, partesFecha } from "@/lib/fecha";
import { useHoy } from "@/components/Hoy";

export function FechaColumna({ iso }: { iso: string }) {
  const f = partesFecha(iso, useHoy());
  return <time dateTime={iso}>{f.diaMes}<span>{f.detalle}</span></time>;
}

/** Agenda de la home. Los ítems que ya pasaron salen solos; el texto de cada uno no se reescribe. */
export function FechasBanda() {
  const fechas = agendaFinDeAno(useHoy());
  if (fechas.length === 0) return null;
  return (
    <div className="fechas-banda">
      <ol>
        {fechas.map((item) => {
          const { dia, mes } = diaYMesCorto(item.fecha);
          return (
            <li key={item.fecha}>
              <time className="d" dateTime={item.fecha}>{dia}<small>{mes}</small></time>
              <p>{item.texto}</p>
            </li>
          );
        })}
      </ol>
      <p className="fuente">{AGENDA_AYUDA}</p>
    </div>
  );
}

type Proximo = {
  fecha: string;
  hora: string;
  cuando: string;
  texto: string;
  fuente: string;
  fuenteUrl: string;
};

/** Se oculta cuando la fecha del dato ya pasó. El texto sale del calendario cargado, no del reloj. */
export function ProximoOficial({ id, dato }: { id: string; dato: Proximo }) {
  const hoy = useHoy();
  if (dato.fecha < hoy) return null;
  return (
    <section className="proximo" aria-labelledby={id}>
      <p className="k" id={id}>Próximo dato oficial</p>
      <span className="d"><time dateTime={dato.hora ? `${dato.fecha}T${dato.hora}` : dato.fecha}>{dato.cuando}</time></span>
      <p>{dato.texto}</p>
      <small><a href={dato.fuenteUrl}>{dato.fuente}</a></small>
    </section>
  );
}

/** Cuenta regresiva. El día del vencimiento y la norma no dependen de hoy. */
export function RelojVencimiento({ iso, cuando, norma, nota }: { iso: string; cuando: string; norma: string; nota: string }) {
  const dias = diasEntre(useHoy(), iso);
  if (dias < 0) return null;
  return (
    <div className="reloj">
      <p className="k">{norma}</p>
      <span className="d">{etiquetaDias(dias)}</span>
      <p>{cuando}</p>
      <small>{nota}</small>
    </div>
  );
}
