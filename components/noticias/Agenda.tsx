"use client";

import { useHoy } from "@/components/Hoy";
import { AGENDA_AYUDA, AGENDA_FUENTE, agendaFinDeAno } from "@/lib/agenda";
import { diaYMesCorto } from "@/lib/fecha";

export function Agenda() {
  const items = agendaFinDeAno(useHoy());
  if (items.length === 0) return null;
  return (
    <section className="agenda-not" aria-labelledby="agenda-titulo">
      <div className="rotulo-sec chico"><h2 id="agenda-titulo">Para agendar</h2></div>
      <ol>
        {items.map((item) => {
          const { dia, mes } = diaYMesCorto(item.fecha);
          return (
            <li key={item.fecha}>
              <time className="cuando" dateTime={item.fecha}>
                {dia}<small>{mes}</small>
              </time>
              <p>{item.texto}</p>
            </li>
          );
        })}
      </ol>
      <p className="fuente">{AGENDA_AYUDA}</p>
      <p className="fuente">{AGENDA_FUENTE}</p>
    </section>
  );
}
