import { AGENDA_AYUDA, AGENDA_FUENTE } from "@/lib/agenda";
import { agendaFinDeAno } from "@/lib/revista";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function Agenda({ hoy }: { hoy: string }) {
  const items = agendaFinDeAno(hoy);
  if (items.length === 0) return null;
  return (
    <section className="agenda-not" aria-labelledby="agenda-titulo">
      <div className="rotulo-sec chico"><h2 id="agenda-titulo">Para agendar</h2></div>
      <ol>
        {items.map((item) => {
          const [, m, d] = item.fecha.split("-");
          return (
            <li key={item.fecha}>
              <time className="cuando" dateTime={item.fecha}>
                {Number(d)}<small>{MESES[Number(m) - 1]}</small>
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
