import assert from "node:assert/strict";
import { test } from "node:test";
import { agendaFinDeAno } from "../lib/agenda";
import { vencimientoDe } from "../lib/calc-pagina";
import {
  ZONA_HORARIA,
  etiquetaDias,
  fechaMastil,
  hoyISO,
  msHastaMedianoche,
  partesFecha,
} from "../lib/fecha";

const cordoba = (iso: string) => new Date(`${iso}-03:00`);

test("la zona del sitio es Córdoba", () => {
  assert.equal(ZONA_HORARIA, "America/Argentina/Cordoba");
});

test("a las 2:10 del 1 de diciembre en Córdoba ya es martes 1, no el 30", () => {
  const instante = cordoba("2026-12-01T02:10:00");
  assert.equal(hoyISO(instante), "2026-12-01");
  assert.equal(fechaMastil(hoyISO(instante)), "Martes 1 de diciembre de 2026");
});

test("la fecha civil cambia a la medianoche de Córdoba, no a la de UTC", () => {
  assert.equal(hoyISO(cordoba("2026-11-30T23:59:59")), "2026-11-30");
  assert.equal(hoyISO(cordoba("2026-12-01T00:00:00")), "2026-12-01");
  assert.equal(hoyISO(new Date("2026-12-01T02:59:59.000Z")), "2026-11-30");
  assert.equal(hoyISO(new Date("2026-12-01T03:00:00.000Z")), "2026-12-01");
});

test("el temporizador apunta a la medianoche siguiente en Córdoba", () => {
  assert.equal(msHastaMedianoche(cordoba("2026-12-01T02:10:00")), (21 * 60 + 50) * 60 * 1000);
  assert.equal(msHastaMedianoche(cordoba("2026-11-30T23:59:59")), 1000);
  assert.equal(msHastaMedianoche(cordoba("2026-12-01T00:00:00")), 86_400_000);
});

test("«Hoy» y el plazo usan la misma fecha, y la de publicación no se reescribe", () => {
  assert.deepEqual(partesFecha("2026-11-30", "2026-12-01"), { diaMes: "30 nov", detalle: "Lunes" });
  assert.equal(partesFecha("2026-12-01", "2026-12-01").detalle, "Hoy");
  assert.equal(etiquetaDias(17), "17 días");
  assert.equal(etiquetaDias(1), "1 día");
  assert.equal(etiquetaDias(0), "Hoy");
  const reloj = vencimientoDe("aguinaldo", "2026-12-01");
  assert.equal(reloj?.dias, 17);
  assert.equal(reloj?.cantidad, "17 días");
  assert.equal(vencimientoDe("aguinaldo", "2026-12-18")?.cantidad, "Hoy");
  assert.equal(vencimientoDe("aguinaldo", "2026-12-19"), null);
});

test("la agenda deja atrás el 1 de diciembre cuando ya es 2, sin inventar fechas", () => {
  const primero = agendaFinDeAno("2026-12-01").map((it) => it.fecha);
  const segundo = agendaFinDeAno("2026-12-02").map((it) => it.fecha);
  assert.deepEqual(primero, ["2026-12-01", "2026-12-18"]);
  assert.deepEqual(segundo, ["2026-12-18"]);
  assert.equal(agendaFinDeAno("2027-01-01").length, 0);
});
