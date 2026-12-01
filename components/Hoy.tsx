"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fechaMastil, hoyISO, msHastaMedianoche } from "@/lib/fecha";

const HoyContext = createContext<string>("");

/**
 * El primer render usa la fecha del HTML (la del build) para no desalinear
 * la hidratación. Recién después se lee el reloj y se agenda el cambio de medianoche.
 */
export function HoyProvider({ inicial, children }: { inicial: string; children: ReactNode }) {
  const [hoy, setHoy] = useState(inicial);

  useEffect(() => {
    let vigente = true;
    let medianoche = 0;
    const aplicar = () => {
      if (!vigente) return;
      const next = hoyISO();
      setHoy((prev) => (prev === next ? prev : next));
    };
    const programar = () => {
      medianoche = window.setTimeout(() => {
        aplicar();
        programar();
      }, msHastaMedianoche());
    };
    const primer = window.setTimeout(aplicar, 0);
    programar();
    return () => {
      vigente = false;
      window.clearTimeout(primer);
      window.clearTimeout(medianoche);
    };
  }, []);

  return <HoyContext.Provider value={hoy}>{children}</HoyContext.Provider>;
}

export function useHoy(): string {
  return useContext(HoyContext);
}

export function FechaDelDia() {
  const hoy = useHoy();
  return <time dateTime={hoy}>{fechaMastil(hoy)}</time>;
}

export function AnioActual() {
  return useHoy().slice(0, 4);
}
