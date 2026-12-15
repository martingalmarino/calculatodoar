import { test } from "node:test";
import assert from "node:assert/strict";
import { DESTACADAS } from "../lib/content";
import { fechaVisible, getNotaPorSlug, getNotasPublicadas } from "../lib/noticias";
import { agruparPorDia, cifrasDeNota, notasDestacadas, proximoDatoOficial } from "../lib/noticias-vista";

test("destacadas siguen el orden del repo y no arman un ranking de lecturas", () => {
  const notas = getNotasPublicadas();
  const dest = notasDestacadas(notas);
  assert.ok(dest.length > 0);
  assert.ok(dest.every((n) => (DESTACADAS as readonly string[]).includes(n.calculadoraRelacionada.slug)));
  const orden = dest.map((n) => DESTACADAS.indexOf(n.calculadoraRelacionada.slug as (typeof DESTACADAS)[number]));
  assert.deepEqual(orden, [...orden].sort((a, b) => a - b));
  assert.equal(new Set(dest.map((n) => n.slug)).size, dest.length);
});

test("las cifras de la nota de inflación salen de la serie y el resto no las muestra", () => {
  const inf = getNotaPorSlug("inflacion-noviembre-2026-indec");
  assert.ok(inf);
  const cifras = cifrasDeNota(inf);
  assert.ok(cifras);
  assert.match(cifras.cifras.map((c) => c.valor).join(" "), /1,5/);
  assert.match(cifras.cifras.map((c) => c.valor).join(" "), /31,9/);
  assert.match(cifras.fuente, /INDEC/);
  const dni = getNotaPorSlug("dni-nuevas-tarifas-renaper");
  assert.ok(dni);
  assert.equal(cifrasDeNota(dni), null);
  const combustible = getNotaPorSlug("impuesto-combustibles-postergado-enero-2027");
  assert.ok(combustible);
  assert.equal(cifrasDeNota(combustible), null);
});

test("el próximo dato oficial es la publicación del IPC que todavía no pasó", () => {
  const hoy = proximoDatoOficial("2026-12-15");
  assert.ok(hoy);
  assert.equal(hoy.fecha, "2027-01-14");
  assert.match(hoy.texto, /diciembre/);
  assert.match(hoy.texto, /16 h/);
  assert.equal(proximoDatoOficial("2027-01-15"), null);
});

test("el archivo agrupa las notas por la fecha visible, en el orden recibido", () => {
  const notas = getNotasPublicadas();
  const grupos = agruparPorDia(notas);
  assert.ok(notas[0]);
  assert.equal(grupos[0]?.iso, fechaVisible(notas[0]));
  assert.equal(grupos.reduce((n, g) => n + g.notas.length, 0), notas.length);
});
