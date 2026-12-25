import type { Miembro } from "@/payload-types";
import type { CollectionBeforeValidateHook } from "payload";

type Periodo = Partial<Miembro["trayectoria"][number]>;
type Membresia = Partial<Pick<Miembro, "fecha_entrada" | "fecha_salida">>;

interface Rango {
  periodo: Periodo;
  // Month numbers. An unknown start is -Infinity and an open end is Infinity.
  inicio: number;
  fin: number;
}

const formatoMes = new Intl.DateTimeFormat("es-MX", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Months are read in UTC because the panel saves the dates it picks at
// 12:00 UTC, whatever the browser's time zone.
function mesDe(fecha: string | null | undefined): number | null {
  if (!fecha) return null;
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return null;
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

const fechaDe = (mes: number) => new Date(Date.UTC(Math.floor(mes / 12), mes % 12, 1, 12));

const nombreDe = (mes: number) => formatoMes.format(fechaDe(mes));

// Oldest first. The last one is the open period, or the most recent if none is open.
function ordenar(periodos: Periodo[]): Rango[] {
  return periodos
    .map((periodo) => ({
      periodo,
      inicio: mesDe(periodo.fecha_inicio) ?? -Infinity,
      fin: mesDe(periodo.fecha_fin) ?? Infinity,
    }))
    .sort((a, b) => {
      if (a.fin !== b.fin) return a.fin < b.fin ? -1 : 1;
      if (a.inicio !== b.inicio) return a.inicio < b.inicio ? -1 : 1;
      return 0;
    });
}

export function validarTrayectoria(
  periodos: Periodo[] | null | undefined,
  { fecha_entrada, fecha_salida }: Membresia,
): string | true {
  if (!Array.isArray(periodos) || periodos.length === 0) {
    return "Agrega al menos un periodo con el cargo del miembro.";
  }

  const rangos = ordenar(periodos);
  const entrada = mesDe(fecha_entrada);
  const salida = mesDe(fecha_salida);

  if (rangos.filter(({ fin }) => fin === Infinity).length > 1) {
    return "Solo un periodo puede quedar sin fecha de fin: el del cargo actual.";
  }

  for (const { inicio, fin } of rangos) {
    if (inicio > fin) {
      return `Un periodo termina (${nombreDe(fin)}) antes de empezar (${nombreDe(inicio)}).`;
    }

    if (entrada !== null) {
      const fueraDeEntrada = [inicio, fin].find((mes) => Number.isFinite(mes) && mes < entrada);
      if (fueraDeEntrada !== undefined) {
        return `Un periodo incluye ${nombreDe(fueraDeEntrada)}, antes de la fecha de ingreso a CSI PRO (${nombreDe(entrada)}).`;
      }
    }

    if (salida !== null && fin > salida) {
      return fin === Infinity
        ? `El miembro tiene fecha de salida (${nombreDe(salida)}), así que todos los periodos necesitan fecha de fin.`
        : `Un periodo termina en ${nombreDe(fin)}, después de la fecha de salida de CSI PRO (${nombreDe(salida)}).`;
    }
  }

  for (let i = 1; i < rangos.length; i++) {
    const anterior = rangos[i - 1];
    const actual = rangos[i];

    if (actual.inicio === -Infinity) {
      return "Solo el periodo más antiguo puede quedar sin fecha de inicio.";
    }
    if (anterior.fin > actual.inicio) {
      return `Se traslapan el periodo que termina en ${nombreDe(anterior.fin)} y el que empieza en ${nombreDe(actual.inicio)}. Un miembro solo puede tener un cargo a la vez.`;
    }
  }

  return true;
}

// Saves every period date as day 1 at 12:00 UTC, so it shows as the same month
// in Hermosillo and in UTC, and sets `cargo`, which the website reads.
export const sincronizarCargo: CollectionBeforeValidateHook<Miembro> = ({ data }) => {
  const periodos = data?.trayectoria;
  if (!Array.isArray(periodos) || periodos.length === 0) return data;

  const trayectoria = periodos.map((periodo) => {
    const inicio = mesDe(periodo.fecha_inicio);
    const fin = mesDe(periodo.fecha_fin);
    return {
      ...periodo,
      ...(inicio !== null && { fecha_inicio: fechaDe(inicio).toISOString() }),
      ...(fin !== null && { fecha_fin: fechaDe(fin).toISOString() }),
    };
  });

  return { ...data, trayectoria, cargo: ordenar(trayectoria).at(-1).periodo.cargo };
};
