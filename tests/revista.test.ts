import { test } from "node:test";
import assert from "node:assert/strict";
import { fechaMastil, partesFecha } from "../lib/format";
import { getNotasPublicadas } from "../lib/noticias";
import {
  CIFRAS_HOY,
  agendaFinDeAno,
  armarHome,
  cifrasInvalidas,
  fichasFinDeAno,
  fichasInvalidas,
  notasDeCategoria,
} from "../lib/revista";

test("la fecha del mástil nombra el día", () => {
  assert.equal(fechaMastil("2026-11-30"), "Lunes 30 de noviembre de 2026");
  assert.deepEqual(partesFecha("2026-11-30", "2026-11-30"), { diaMes: "30 nov", detalle: "Hoy" });
  assert.equal(partesFecha("2026-11-27", "2026-11-30").detalle, "Viernes");
});

test("cada cifra de hoy está en una nota publicada y enlaza de verdad", () => {
  assert.ok(CIFRAS_HOY.length >= 1);
  assert.deepEqual(cifrasInvalidas(), []);
});

test("la nota principal de la home es la más reciente y el costado no la repite", () => {
  const notas = getNotasPublicadas();
  const home = armarHome(notas);
  assert.equal(home.principal?.slug, notas[0]?.slug);
  assert.ok(home.costado.every((n) => n.slug !== home.principal?.slug));
  assert.ok(home.ultimas[0]?.slug === home.principal?.slug);
  assert.ok(home.costado.length <= 3);
  assert.ok(home.ultimas.length <= 5);
});

test("las secciones de la home no mezclan categorías", () => {
  const notas = getNotasPublicadas();
  for (const slug of ["laboral", "impuestos", "finanzas", "hogar"] as const) {
    assert.ok(notasDeCategoria(notas, slug).every((n) => n.categoria === slug));
  }
  assert.ok(notasDeCategoria(notas, "hogar").length >= 1);
  assert.ok(notasDeCategoria(notas, "impuestos").length >= 1);
});

test("fin de año cita notas reales y la agenda no inventa fechas", () => {
  assert.deepEqual(fichasInvalidas(), []);
  assert.ok(fichasFinDeAno().some((f) => f.calc.slug === "aguinaldo"));
  const hoy = "2026-11-30";
  const items = agendaFinDeAno(hoy);
  assert.ok(items.length >= 1);
  assert.ok(items.every((it) => it.fecha >= hoy));
  assert.ok(items.some((it) => it.fecha === "2026-12-18"));
  assert.equal(items.some((it) => it.fecha === "2026-11-12"), false);
});
