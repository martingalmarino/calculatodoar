import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CALCULADORAS } from "../lib/content";
import { cifrasDeCuenta, guiaDe, normaDe, notasDeCalculadora, vencimientoDe } from "../lib/calc-pagina";

describe("ficha de calculadora", () => {
  it("cada calculadora tiene una norma tomada de su procedencia", () => {
    for (const c of CALCULADORAS) {
      const norma = normaDe(c.slug);
      assert.ok(norma && norma.length > 8, c.slug);
    }
  });

  it("el aguinaldo cita el art. 122 y no usa la tolerancia de 4 días como norma", () => {
    const cifras = cifrasDeCuenta("aguinaldo");
    const normas = cifras.map((c) => c.norma).join(" | ");
    assert.match(cifras.map((c) => c.valor).join(" "), /184/);
    assert.match(cifras[0]?.norma ?? "", /no fija divisor/);
    assert.doesNotMatch(cifras[0]?.norma ?? "", /art\.\s*$/);
    assert.match(normas, /122/);
    assert.doesNotMatch(normas, /128|4 días hábiles/);
    const reloj = vencimientoDe("aguinaldo", "2026-11-30");
    assert.ok(reloj);
    assert.equal(reloj.iso, "2026-12-18");
    assert.equal(reloj.dias, 18);
    assert.match(reloj.norma, /122/);
    assert.doesNotMatch(reloj.norma, /128/);
    assert.equal(vencimientoDe("aguinaldo", "2026-12-19"), null);
    assert.equal(vencimientoDe("sueldo-neto", "2026-11-30"), null);
  });

  it("no inventa precios de combustible y usa la guía de nafta para un viaje en auto", () => {
    assert.equal(cifrasDeCuenta("combustible").length, 0);
    assert.equal(guiaDe("aguinaldo")?.slug, "como-se-calcula-el-aguinaldo");
    assert.equal(guiaDe("sueldo-neto"), null);
    assert.equal(guiaDe("combustible")?.slug, "cuanto-cuesta-la-nafta-de-un-viaje-en-auto");
  });

  it("arma las notas con la calculadora relacionada y, si faltan, con la categoría", () => {
    const aguinaldo = notasDeCalculadora("aguinaldo", "laboral", "como-se-calcula-el-aguinaldo");
    assert.ok(aguinaldo.length >= 1 && aguinaldo.length <= 3);
    assert.ok(aguinaldo.every((n) => n.slug !== "como-se-calcula-el-aguinaldo"));
    assert.ok(aguinaldo.every((n) => n.calculadoraRelacionada.slug === "aguinaldo" || n.categoria === "laboral"));
    const combustible = notasDeCalculadora("combustible", "hogar");
    assert.ok(combustible.some((n) => n.slug === "impuesto-combustibles-postergado-enero-2027"));
  });

  it("las cifras de sueldo, IVA e inflación salen de los parámetros", () => {
    assert.match(cifrasDeCuenta("sueldo-neto").map((c) => c.valor).join(" "), /17 %/);
    assert.match(cifrasDeCuenta("iva").map((c) => c.valor).join(" "), /21%/);
    assert.match(cifrasDeCuenta("inflacion").map((c) => c.valor).join(" "), /2026-10/);
  });
});
