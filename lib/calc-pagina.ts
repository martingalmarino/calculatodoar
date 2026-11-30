// Valores, norma y notas de la ficha de cada calculadora.
// Solo datos ya publicados en /data y en las notas. Si no hay un número o una fecha, el bloque no se arma.
import { AGENDA } from "./agenda";
import type { CalcSlug, CategoriaSlug } from "./content";
import { EJEMPLOS } from "./ejemplos";
import { fechaAR, pct, pesos } from "./format";
import { getNotasPublicadas, type Nota } from "./noticias";
import {
  aguinaldo,
  ansesActual,
  asignacionesFamiliares,
  autonomos,
  casasParticulares,
  contribuciones,
  dolar,
  ganancias,
  indemnizacion,
  ipc,
  iva,
  monotributo,
  plazoFijo,
  prestamos,
  PROCEDENCIA,
  sellosAlquiler,
  sueldoNeto,
  tasas,
  ultimoIPC,
  ultimaUVA,
  vacacionesHoras,
} from "./data";

export type CifraCuenta = { valor: string; detalle: string; norma: string };

/** Segunda cuota del SAC. La fecha está en la agenda; la norma es el art. 122, no el art. 128. */
export const VENCIMIENTO_AGUINALDO = "2026-12-18";

const chip = (valor: string, detalle: string, norma: string): CifraCuenta => ({ valor, detalle, norma });
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function diaSemana(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

function diasEntre(desde: string, hasta: string): number {
  const [y1, m1, d1] = desde.split("-").map(Number);
  const [y2, m2, d2] = hasta.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

/** Texto de norma para el sello, tomado de la procedencia que ya muestra Fuentes. */
export function normaDe(slug: CalcSlug): string | null {
  const clave = EJEMPLOS[slug]?.procedencia[0];
  if (!clave) return null;
  return PROCEDENCIA[clave]?.nombre ?? null;
}

function aportes(): CifraCuenta {
  const a = sueldoNeto.aportesTrabajador;
  return chip(
    pct(sueldoNeto.total),
    `Jubilación ${pct(a.jubilacionSIPA)}, PAMI ${pct(a.leyPAMI19032)} y obra social ${pct(a.obraSocial)}`,
    PROCEDENCIA.aportes.nombre,
  );
}

function topeAnses(): CifraCuenta {
  const devengado = ansesActual.periodoDevengado.split("-").reverse().join("/");
  return chip(
    pesos(ansesActual.baseImponibleMaxima),
    "Base imponible máxima de ANSES",
    `${ansesActual.norma}. Período devengado ${devengado}`,
  );
}

function ipcChips(): CifraCuenta[] {
  const ult = ultimoIPC();
  const variacion = ipc.serie[ipc.serie.length - 1]?.[2];
  return [
    chip(ult.periodo, "Último IPC publicado", PROCEDENCIA.ipc.nombre),
    ...(variacion != null
      ? [chip(`${variacion.toLocaleString("es-AR")} %`, `Variación mensual de ${ult.periodo}`, PROCEDENCIA.ipc.nombre)]
      : []),
    chip(fechaAR(ipc.proximaPublicacion.fecha), `Próxima publicación (${ipc.proximaPublicacion.periodo})`, PROCEDENCIA.ipc.nombre),
  ];
}

/** Tira «valores que usa la cuenta». Vacía si la calculadora no precarga un parámetro. */
export function cifrasDeCuenta(slug: CalcSlug): CifraCuenta[] {
  switch (slug) {
    case "sueldo-neto":
      return [
        aportes(),
        topeAnses(),
        chip(
          pesos(ansesActual.baseImponibleMinima),
          "Base imponible mínima de ANSES",
          `${ansesActual.norma}. Período devengado ${ansesActual.periodoDevengado.split("-").reverse().join("/")}`,
        ),
      ];
    case "aguinaldo": {
      const s1 = aguinaldo.diasDelSemestre["2026-S1"];
      const s2 = aguinaldo.diasDelSemestre["2026-S2"];
      const bisiesto = aguinaldo.diasDelSemestre.bisiestoS1;
      const corte = aguinaldo.criterioDivisor.search(/(?<!art)\. /i);
      const criterio = corte === -1 ? aguinaldo.criterioDivisor : aguinaldo.criterioDivisor.slice(0, corte + 1);
      return [
        chip(
          `${s2} días`,
          `Segundo semestre de 2026 (${s1} en el primero${bisiesto ? `; ${bisiesto} si ese semestre es bisiesto` : ""})`,
          criterio.endsWith(".") ? criterio : `${criterio}.`,
        ),
        aportes(),
        topeAnses(),
        chip(
          `${aguinaldo.vencimientos.primeraCuota} y ${aguinaldo.vencimientos.segundaCuota}`,
          "Vencimientos de cada cuota",
          "Art. 122 LCT",
        ),
      ];
    }
    case "indemnizacion": {
      const ind = indemnizacion as typeof indemnizacion & {
        antiguedad245: { pisoTopeDescripcion: string; unidad: string };
        preaviso231: { norma: string };
      };
      return [
        chip(pct(ind.antiguedad245.pisoTope), ind.antiguedad245.pisoTopeDescripcion, ind.norma),
        chip(
          `${ind.preaviso231.hasta5Anios} o ${ind.preaviso231.masDe5Anios} meses`,
          "Preaviso, según la antigüedad",
          ind.preaviso231.norma,
        ),
        chip("1 mes", ind.antiguedad245.unidad, ind.norma),
      ];
    }
    case "vacaciones": {
      const dias = vacacionesHoras.vacaciones.diasArt150.map((v) => v.dias);
      return [
        chip(String(vacacionesHoras.vacaciones.divisor), vacacionesHoras.vacaciones.valorDiaArt155, vacacionesHoras.vacaciones.norma),
        chip(`${Math.min(...dias)} a ${Math.max(...dias)} días`, vacacionesHoras.vacaciones.antiguedadAl, vacacionesHoras.vacaciones.norma),
      ];
    }
    case "horas-extras": {
      const he = vacacionesHoras.horasExtras;
      return [
        ...he.recargos.map((r) => chip(pct(r.recargo), `Recargo en ${r.descripcion}`, he.normaRecargos)),
        chip(`${he.limites.mensual} h`, `Límite mensual (${he.limites.anual} h al año)`, he.limites.norma),
        chip(`${he.jornadaMaxima.diaria} h`, `Jornada máxima diaria (${he.jornadaMaxima.semanal} h semanales)`, he.jornadaMaxima.norma),
      ];
    }
    case "liquidacion-final":
      return [
        chip(
          `${aguinaldo.vencimientos.primeraCuota} y ${aguinaldo.vencimientos.segundaCuota}`,
          "Vencimientos del SAC que entra en la liquidación",
          "Art. 122 LCT",
        ),
        chip(pct(indemnizacion.antiguedad245.pisoTope), (indemnizacion.antiguedad245 as unknown as { pisoTopeDescripcion: string }).pisoTopeDescripcion, indemnizacion.norma),
      ];
    case "costo-laboral": {
      const tipoA = contribuciones.seguridadSocial.alicuotas.find((x) => x.clave === "A");
      const tipoB = contribuciones.seguridadSocial.alicuotas.find((x) => x.clave === "B");
      const out: CifraCuenta[] = [];
      if (tipoB) out.push(chip(pct(tipoB.alicuota), tipoB.descripcion, contribuciones.seguridadSocial.norma));
      if (tipoA) out.push(chip(pct(tipoA.alicuota), tipoA.descripcion, contribuciones.seguridadSocial.norma));
      out.push(chip(
        pct(contribuciones.fal.alicuotas.mipyme),
        `FAL para MiPyME (${pct(contribuciones.fal.alicuotas.grandes)} grandes empresas), desde ${contribuciones.fal.primerPeriodoDevengado.split("-").reverse().join("/")}`,
        contribuciones.fal.nombre,
      ));
      out.push(chip(
        pesos(contribuciones.seguroVidaObligatorio.valor),
        `Seguro de vida obligatorio desde ${fechaAR(contribuciones.seguroVidaObligatorio.vigenciaDesde)}`,
        contribuciones.seguroVidaObligatorio.norma,
      ));
      return out;
    }
    case "casas-particulares":
      return [
        chip(pct(casasParticulares.antiguedad.porcentajePorAnio), "Antigüedad por año, sobre el subtotal", casasParticulares.antiguedad.norma),
        chip(pct(casasParticulares.zonaDesfavorable.porcentaje), "Zona desfavorable, sobre el mínimo de escala", casasParticulares.norma),
      ];
    case "asignaciones-familiares":
      return [
        chip(pesos(asignacionesFamiliares.topeIgf), "Tope de ingreso del grupo familiar", asignacionesFamiliares.norma),
        chip(pesos(asignacionesFamiliares.topePorIntegrante.monto), "Tope por integrante", asignacionesFamiliares.topePorIntegrante.norma),
        chip(pct(asignacionesFamiliares.auhRetencion.cobroMensual), "Porcentaje de la AUH que se cobra cada mes", asignacionesFamiliares.auhRetencion.norma),
      ];
    case "ganancias": {
      const d = ganancias.anual.deduccionesArt30;
      const primera = ganancias.anual.escalaArt94[0];
      return [
        chip(pesos(d.gni), "Ganancia no imponible", PROCEDENCIA.ganancias.nombre),
        chip(pesos(d.deduccionEspecialAp2Empleados), "Deducción especial para empleados", ganancias.anual.uso),
        ...(primera ? [chip(pct(primera.alicuota), "Primer tramo de la escala del art. 94", ganancias.anual.uso)] : []),
      ];
    }
    case "retencion-ganancias":
      return [topeAnses(), aportes(), chip(String(ganancias.periodoFiscal), "Período fiscal de las tablas", PROCEDENCIA.ganancias.nombre)];
    case "monotributo": {
      const a = monotributo.categorias[0];
      const out = [chip(fechaAR(monotributo.vigenciaDesde), "Vigencia de la tabla", PROCEDENCIA.monotributo.nombre)];
      if (a) {
        out.push(chip(pesos(a.ingresosBrutosAnuales), `Tope de ingresos de la categoría ${a.categoria}`, PROCEDENCIA.monotributo.nombre));
        out.push(chip(pesos(a.total.servicios), `Cuota mensual de servicios, categoría ${a.categoria}`, PROCEDENCIA.monotributo.nombre));
      }
      return out;
    }
    case "iva":
      return [0.21, 0.105, 0.27].flatMap((valor) => {
        const alicuota = iva.alicuotas.find((a) => a.valor === valor);
        return alicuota ? [chip(alicuota.etiqueta, alicuota.ayuda, iva.norma)] : [];
      });
    case "autonomos": {
      const row = autonomos.grupos[0]?.categorias[0];
      const out = [chip(fechaAR(autonomos.vigenciaDesde), autonomos.notaVigencia, PROCEDENCIA.autonomos.nombre)];
      if (row) out.push(chip(pesos(row.importeMensual), row.etiqueta, PROCEDENCIA.autonomos.nombre));
      return out;
    }
    case "actualizacion-alquiler":
    case "inflacion":
      return ipcChips();
    case "costo-alquilar": {
      const pba = sellosAlquiler.jurisdicciones.pba as {
        norma: string;
        general: { alicuota: number; detalle: string };
        viviendaUnica: { valuacionTope: number };
      };
      return [
        chip(String(sellosAlquiler.ejercicioFiscal), "Ejercicio fiscal de las leyes impositivas", PROCEDENCIA.sellosAlquiler.nombre),
        chip(pct(pba.general.alicuota), pba.general.detalle, pba.norma),
        chip(pesos(pba.viviendaUnica.valuacionTope), "Tope de valuación fiscal para la exención de vivienda única en PBA", pba.norma),
      ];
    }
    case "cuotas-o-contado": {
      const ref = tasas.series.find((s) => s.clave === "inflacionMensual");
      return ref
        ? [chip(`${ref.valor.toLocaleString("es-AR")} %`, "Inflación mensual de referencia para precargar la tasa", `${ref.nombre}. ${fechaAR(ref.fecha)}`)]
        : [];
    }
    case "dolar-tarjeta": {
      const oficial = dolar.referencias.find((r) => r.clave === "oficialMinorista");
      const out = [
        chip(pct(dolar.percepcionGananciasBienesPersonales.alicuota), "Percepción a cuenta de Ganancias o Bienes Personales", dolar.percepcionGananciasBienesPersonales.norma),
        chip(pct(dolar.ivaServiciosDigitales.alicuota), "IVA sobre servicios digitales del exterior", dolar.ivaServiciosDigitales.norma),
      ];
      if (oficial) out.push(chip(pesos(oficial.valor), oficial.nombre, `Referencia BCRA al ${fechaAR(oficial.fecha)}`));
      if (!dolar.impuestoPais.vigente) out.push(chip("No rige", dolar.impuestoPais.detalle, `Desde ${fechaAR(dolar.impuestoPais.finVigencia)}`));
      return out;
    }
    case "plazo-fijo": {
      const uva = ultimaUVA();
      const dep = tasas.series.find((s) => s.clave === "depositos30d");
      const out = [
        chip(pesos(plazoFijo.seguroDepositos.montoMaximo), "Tope del seguro de depósitos, por persona y entidad", plazoFijo.seguroDepositos.norma),
        chip(`${plazoFijo.plazoMinimo.tasaFijaPesos} días`, "Plazo mínimo del tradicional", plazoFijo.norma),
        chip(uva.valor.toLocaleString("es-AR"), `Última UVA publicada (${fechaAR(uva.fecha)})`, PROCEDENCIA.uva.nombre),
      ];
      if (dep) out.push(chip(`${dep.valor.toLocaleString("es-AR")} %`, dep.nombre, `BCRA al ${fechaAR(dep.fecha)}`));
      return out;
    }
    case "rendimiento-billeteras":
      return [chip(
        pesos(plazoFijo.seguroDepositos.montoMaximo),
        "Tope del seguro de depósitos en cuentas bancarias. No cubre billeteras ni FCI.",
        plazoFijo.seguroDepositos.norma,
      )];
    case "prestamos": {
      const ref = tasas.series.find((s) => s.clave === "prestamosPersonales");
      const uva = ultimaUVA();
      const out = [
        chip(pct(prestamos.ivaIntereses.alicuota), prestamos.ivaIntereses.aplica, prestamos.ivaIntereses.exencion),
        chip(uva.valor.toLocaleString("es-AR"), `Última UVA publicada (${fechaAR(uva.fecha)})`, PROCEDENCIA.uva.nombre),
      ];
      if (ref) out.push(chip(`${ref.valor.toLocaleString("es-AR")} %`, ref.nombre, `BCRA al ${fechaAR(ref.fecha)}`));
      return out;
    }
    case "combustible":
      return [];
    default:
      return [];
  }
}

export type VencimientoCalc = {
  iso: string;
  dias: number;
  cantidad: string;
  cuando: string;
  norma: string;
  nota: string;
};

/**
 * Reloj de vencimiento. Hoy solo el aguinaldo tiene una fecha legal en la agenda.
 * Si esa fecha ya pasó, no se muestra un conteo.
 */
export function vencimientoDe(slug: CalcSlug, hoy: string): VencimientoCalc | null {
  if (slug !== "aguinaldo") return null;
  const item = AGENDA.find((a) => a.fecha === VENCIMIENTO_AGUINALDO);
  if (!item) return null;
  const dias = diasEntre(hoy, item.fecha);
  if (dias < 0) return null;
  const dia = diaSemana(item.fecha);
  return {
    iso: item.fecha,
    dias,
    cantidad: dias === 0 ? "Hoy" : dias === 1 ? "1 día" : `${dias} días`,
    cuando: `para el ${dia} ${aguinaldo.vencimientos.segundaCuota}, cuando vence la segunda cuota.`,
    norma: "Vencimiento legal · art. 122 LCT",
    nota: "La ley no menciona la tolerancia de 4 días hábiles del art. 128.",
  };
}

/** Guía publicada cuya calculadora relacionada es esta. Sin guía, no hay columna editorial. */
export function guiaDe(slug: CalcSlug): Nota | null {
  return getNotasPublicadas().find((n) => n.tipo === "guia" && n.calculadoraRelacionada.slug === slug) ?? null;
}

/** Notas de esta calculadora y, si faltan, de su categoría. No repite la guía del costado. */
export function notasDeCalculadora(slug: CalcSlug, categoria: CategoriaSlug, excluir?: string, limite = 3): Nota[] {
  const notas = getNotasPublicadas().filter((n) => n.slug !== excluir);
  const directas = notas.filter((n) => n.calculadoraRelacionada.slug === slug);
  const deCategoria = notas.filter((n) => n.categoria === categoria && n.calculadoraRelacionada.slug !== slug);
  const vistos = new Set<string>();
  const out: Nota[] = [];
  for (const n of [...directas, ...deCategoria]) {
    if (vistos.has(n.slug)) continue;
    vistos.add(n.slug);
    out.push(n);
    if (out.length === limite) break;
  }
  return out;
}
