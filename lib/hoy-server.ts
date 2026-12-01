import { cache } from "react";
import { hoyISO } from "@/lib/fecha";

/**
 * Una sola fecha por render de servidor (layout y página).
 * En una página estática queda la del build: el cliente la reemplaza
 * con el reloj de Córdoba después de hidratar.
 */
export const hoyDelRender = cache(() => hoyISO());
