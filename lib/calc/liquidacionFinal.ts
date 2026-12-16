import { calcularIndemnizacion, type IndemnizacionParams } from "./indemnizacion";
import { parseISO } from "./fechas";

export type MotivoLiquidacion =
  | "renuncia"
  | "despidoSinCausa"
  | "despidoConCausa"
  | "mutuoAcuerdo"
  | "periodoPrueba"
  | "plazoFijo";

export interface MotivoConfig {
  clave: string;
  nombre: string;
  rubros: string[];
  nota: string;
}

export interface LiquidacionParams {
  motivos: MotivoConfig[];
  sacSobreVacaciones: string;
  indem: IndemnizacionParams;
}

export interface RubroLiquidacion {
  clave: string;
  label: string;
  porque: string;
  monto: number;
}

const META: Record<string, { label: string; porque: string }> = {
  diasTrabajados: { label: "Días trabajados del mes", porque: "Remuneración proporcional del mes (LCT)" },
  vacacionesNoGozadas: { label: "Vacaciones no gozadas", porque: "Arts. 150, 155 y 156 LCT" },
  sacProporcional: { label: "SAC proporcional", porque: "Arts. 121–123 LCT" },
  antiguedad245: { label: "Indemnización por antigüedad", porque: "Art. 245 LCT" },
  preaviso: { label: "Preaviso omitido", porque: "Art. 231 inc. b LCT" },
  integracionMes: { label: "Integración del mes", porque: "Art. 233 LCT" },
  sacSobrePreavisoIntegracion: { label: "SAC sobre preaviso e integración", porque: "Criterio usual (1/12)" },
  gratificacionPactada: { label: "Gratificación pactada", porque: "Art. 241 LCT" },
  indemnizacion247: { label: "Indemnización por vencimiento del plazo", porque: "Arts. 95, 250 y 247 LCT: mitad del art. 245" },
};

export type LiquidacionResult =
  | {
      ok: true;
      motivo: string;
      nombreMotivo: string;
      notaMotivo: string;
      aviso: string | null;
      rubros: RubroLiquidacion[];
      total: number;
      diasVacaciones: number;
      preavisoTrabajador15dias: boolean;
      sacYaCobrado: boolean;
      indem: NonNullable<ReturnType<typeof calcularIndemnizacion>>;
    }
  | { ok: false; error: string };

/** Suma años y meses sin desbordar el día (31/1 + 1 mes = 28/2 o 29/2). */
function sumarAniosMeses(fecha: Date, anios: number, meses: number) {
  const indice = fecha.getUTCFullYear() * 12 + fecha.getUTCMonth() + anios * 12 + meses;
  const y = Math.floor(indice / 12);
  const m = indice - y * 12;
  const ultimo = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(fecha.getUTCDate(), ultimo)));
}

export function calcularLiquidacionFinal(
  i: {
    motivo: MotivoLiquidacion;
    ingreso: string;
    egreso: string;
    mejorRemuneracion: number;
    vacacionesGozadas: number;
    topeConvenio: number;
    huboPreaviso: boolean;
    /** El SAC del semestre en curso ya se pagó (por ejemplo, el 18/12 y el egreso es el 31/12). */
    sacYaCobrado?: boolean;
    /**
     * Fin de plazo fijo: hubo preaviso del art. 94 (entre 1 y 2 meses).
     * Sin este dato no se suma el art. 247.
     */
    preavisoExtincion?: boolean;
    gratificacion?: number;
  },
  p: LiquidacionParams,
): LiquidacionResult {
  const config = p.motivos.find((m) => m.clave === i.motivo);
  if (!config) return { ok: false, error: "Elegí el motivo de egreso." };

  const plazoFijo = i.motivo === "plazoFijo";
  const indem = calcularIndemnizacion({
    ingreso: i.ingreso,
    egreso: i.egreso,
    mejorRemuneracion: i.mejorRemuneracion,
    vacacionesGozadas: i.vacacionesGozadas,
    topeConvenio: i.topeConvenio,
    // En el vencimiento del plazo no hay preaviso sustitutivo ni integración (arts. 232 y 233).
    huboPreaviso: plazoFijo ? true : i.huboPreaviso,
    superoPrueba: i.motivo !== "periodoPrueba",
  }, p.indem);
  if (!indem) return { ok: false, error: "Revisá las fechas de ingreso y egreso." };

  const ingreso = parseISO(i.ingreso);
  const egreso = parseISO(i.egreso);
  const alMenosUnAnio = egreso.getTime() >= sumarAniosMeses(ingreso, 1, 0).getTime();
  const menosDeUnMes = egreso.getTime() < sumarAniosMeses(ingreso, 0, 1).getTime();
  const masDeCincoAnios = egreso.getTime() > sumarAniosMeses(ingreso, 5, 0).getTime();
  const preavisoPlazo = i.preavisoExtincion === true;
  // Art. 250: art. 247 solo si medió preaviso, el contrato se cumplió y duró al menos un año.
  // Un contrato de menos de un mes no exige preaviso (art. 94), pero tampoco llega al año.
  const corresponde247 = plazoFijo && alMenosUnAnio && preavisoPlazo;
  const sacYaCobrado = i.sacYaCobrado === true;

  let porque247 = META.indemnizacion247.porque;
  let situacionPlazo = "";
  const avisos: string[] = [];
  if (plazoFijo) {
    if (menosDeUnMes) {
      porque247 = "Arts. 94 y 250 LCT: duró menos de un mes y menos de un año";
      situacionPlazo = " En este caso el contrato duró menos de un mes: el art. 94 no exige preaviso y, al no llegar al año, no corresponde la indemnización del art. 247.";
    } else if (!preavisoPlazo) {
      porque247 = "Art. 94 LCT: sin preaviso no rige el art. 250";
      situacionPlazo = " En este caso no hubo preaviso y el contrato duró al menos un mes: no corresponde el art. 247.";
      avisos.push("Sin el preaviso del art. 94 (entre 1 y 2 meses antes del vencimiento) el contrato se convierte en uno por tiempo indeterminado. No sumamos la indemnización del art. 247. Si la relación se corta igual, no es el vencimiento del plazo: ese caso se parece a un despido sin causa.");
    } else if (!alMenosUnAnio) {
      porque247 = "Art. 250 LCT: hace falta al menos 1 año de contrato";
      situacionPlazo = " En este caso el contrato duró menos de un año: el art. 250 no incluye la indemnización del art. 247.";
    } else {
      situacionPlazo = " En este caso hubo preaviso y el contrato duró al menos un año: se suma la mitad del art. 245.";
    }
    if (masDeCincoAnios) {
      avisos.push("El art. 93 no permite celebrar un contrato a plazo fijo por más de 5 años. Si el plazo superó ese máximo, esta modalidad puede no corresponder.");
    }
  }

  const notaSac = sacYaCobrado
    ? config.rubros.includes("sacSobrePreavisoIntegracion")
      ? " No sumamos el SAC proporcional del semestre porque ya se cobró. El SAC sobre preaviso e integración no es ese pago y sigue en la cuenta."
      : " No sumamos el SAC proporcional del semestre porque ya se cobró."
    : "";

  const montos: Record<string, number> = {
    diasTrabajados: indem.diasMes,
    vacacionesNoGozadas: indem.vacaciones,
    sacProporcional: sacYaCobrado ? 0 : indem.sacProporcional,
    antiguedad245: indem.antiguedad,
    preaviso: indem.preaviso,
    integracionMes: indem.integracion,
    sacSobrePreavisoIntegracion: indem.sacPreaviso,
    gratificacionPactada: Math.max(0, i.gratificacion ?? 0),
    indemnizacion247: corresponde247 ? indem.antiguedad / 2 : 0,
  };

  const rubros: RubroLiquidacion[] = config.rubros.map((clave) => {
    const meta = META[clave] ?? { label: clave, porque: "" };
    let porque = meta.porque;
    if (clave === "sacProporcional" && sacYaCobrado) porque = "Ya cobrado en el semestre (arts. 122 y 123 LCT)";
    if (clave === "indemnizacion247") porque = porque247;
    return { clave, label: meta.label, porque, monto: montos[clave] ?? 0 };
  });

  return {
    ok: true,
    motivo: i.motivo,
    nombreMotivo: config.nombre,
    notaMotivo: `${config.nota}${situacionPlazo}${notaSac}`,
    aviso: avisos.length > 0 ? avisos.join(" ") : null,
    rubros,
    total: rubros.reduce((s, r) => s + r.monto, 0),
    diasVacaciones: indem.diasVacaciones,
    preavisoTrabajador15dias: i.motivo === "renuncia",
    sacYaCobrado,
    indem,
  };
}
