import { test } from "node:test";
import assert from "node:assert/strict";
import { htmlCuerpoNota } from "../components/noticias/CuerpoNota";

test("cada tabla del markdown queda en un contenedor con scroll", () => {
  const html = htmlCuerpoNota("| A | B |\n| --- | --- |\n| 1 | 2 |\n");
  assert.match(html, /<div class="tabla-scroll"><table>/);
  assert.match(html, /<thead>[\s\S]*<th>A<\/th>/);
  assert.match(html, /<td>1<\/td>/);
  assert.equal((html.match(/<table>/g) ?? []).length, 1);
  assert.equal((html.match(/class="tabla-scroll"/g) ?? []).length, 1);
});

test("dos tablas se envuelven por separado", () => {
  const html = htmlCuerpoNota("| A |\n| --- |\n| 1 |\n\n| B |\n| --- |\n| 2 |\n");
  assert.equal((html.match(/class="tabla-scroll"/g) ?? []).length, 2);
  assert.equal((html.match(/<table>/g) ?? []).length, 2);
});

test("un bloque de código no se envuelve como tabla", () => {
  const html = htmlCuerpoNota("```\n<table><tr><td>x</td></tr></table>\n```\n");
  assert.equal(html.includes("tabla-scroll"), false);
  assert.equal(html.includes("<table>"), false);
});
