"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MoneyInput } from "@/components/MoneyInput";
import { calcularAguinaldo, type AguinaldoParams } from "@/lib/calc/aguinaldo";
import { parsePesos, pesos0 } from "@/lib/format";

/** Semestre completo en bruto, con la misma cuenta que la calculadora de aguinaldo. */
export function AguinaldoMomento({ vence, params }: { vence?: string; params: AguinaldoParams }) {
  const [rem, setRem] = useState("1.200.000");
  const r = useMemo(
    () => calcularAguinaldo(
      { anio: 2026, semestre: 2, mejorRemuneracion: parsePesos(rem) },
      params,
    ),
    [params, rem],
  );

  return (
    <section className="herr-mod" aria-labelledby="ag-t">
      <p className="k">Calculadora del momento{vence ? ` · vence el ${vence}` : ""}</p>
      <h3 id="ag-t">¿Cuánto cobrás de aguinaldo?</h3>
      <p>Si trabajaste todo el semestre, el aguinaldo es la mitad de tu mejor sueldo bruto mensual.</p>
      <MoneyInput id="ag" label="Mejor sueldo bruto del semestre" value={rem} onChange={setRem} />
      <p className="res-agu" aria-live="polite">
        <small>Aguinaldo completo, en bruto</small>
        <output htmlFor="ag">{pesos0(r.bruto)}</output>
        <span className="nota">Para el proporcional y el monto en mano, usá la calculadora completa.</span>
      </p>
      <Link className="boton" href="/laboral/aguinaldo/">Calcular proporcional y en mano</Link>
    </section>
  );
}
