import type { Probs } from "./model";

export interface Opcion {
  key: string;
  label: string;
  fn: (m: Probs) => number;
}
export interface Mercado {
  titulo: string;
  corto: string;
  opciones: Opcion[];
}

export const MERCADOS_POR_DEPORTE: Record<string, Record<string, Mercado>> = {
  football: {
    "1X2": {
      titulo: "Resultado final (1X2)",
      corto: "1X2",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m["1"] },
        { key: "EMPATE", label: "Empate", fn: (m) => m.X },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m["2"] },
      ],
    },
    DOBLE: {
      titulo: "Doble oportunidad",
      corto: "Doble",
      opciones: [
        { key: "1X", label: "1X", fn: (m) => m["1"] + m.X },
        { key: "12", label: "12", fn: (m) => m["1"] + m["2"] },
        { key: "X2", label: "X2", fn: (m) => m.X + m["2"] },
      ],
    },
    BTTS: {
      titulo: "Ambos equipos marcan",
      corto: "BTTS",
      opciones: [
        { key: "SI", label: "Sí", fn: (m) => m.ambos_marcan },
        { key: "NO", label: "No", fn: (m) => 100 - m.ambos_marcan },
      ],
    },
    GOLES_25: {
      titulo: "Goles Over/Under 2.5",
      corto: "O/U 2.5",
      opciones: [
        { key: "OVER", label: "Over 2.5", fn: (m) => m.over_25 },
        { key: "UNDER", label: "Under 2.5", fn: (m) => m.under_25 },
      ],
    },
    GOLES_35: {
      titulo: "Goles Over/Under 3.5",
      corto: "O/U 3.5",
      opciones: [
        { key: "OVER", label: "Over 3.5", fn: (m) => m.over_35 },
        { key: "UNDER", label: "Under 3.5", fn: (m) => m.under_35 },
      ],
    },
    DNB: {
      titulo: "Draw No Bet",
      corto: "DNB",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m.dnb_local },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m.dnb_visitante },
      ],
    },
  },
  basketball: {
    ML: {
      titulo: "Moneyline (ganador)",
      corto: "ML",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m["1"] },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m["2"] },
      ],
    },
    TOTAL: {
      titulo: "Total de puntos",
      corto: "Total",
      opciones: [
        { key: "OVER", label: "Over", fn: (m) => m.over_25 },
        { key: "UNDER", label: "Under", fn: (m) => m.under_25 },
      ],
    },
    HANDICAP: {
      titulo: "Hándicap Local -5",
      corto: "AH L-5",
      opciones: [
        { key: "SI", label: "Local gana por 6+", fn: (m) => m.ah_l_menos1 },
        { key: "NO", label: "No", fn: (m) => 100 - m.ah_l_menos1 },
      ],
    },
  },
  baseball: {
    ML: {
      titulo: "Moneyline (ganador)",
      corto: "ML",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m["1"] },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m["2"] },
      ],
    },
    TOTAL: {
      titulo: "Total de carreras",
      corto: "Total",
      opciones: [
        { key: "OVER", label: "Over", fn: (m) => m.over_25 },
        { key: "UNDER", label: "Under", fn: (m) => m.under_25 },
      ],
    },
  },
  hockey: {
    "1X2": {
      titulo: "Resultado final (1X2)",
      corto: "1X2",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m["1"] },
        { key: "EMPATE", label: "Empate", fn: (m) => m.X },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m["2"] },
      ],
    },
    TOTAL: {
      titulo: "Total de goles",
      corto: "Total",
      opciones: [
        { key: "OVER", label: "Over", fn: (m) => m.over_25 },
        { key: "UNDER", label: "Under", fn: (m) => m.under_25 },
      ],
    },
    BTTS: {
      titulo: "Ambos equipos marcan",
      corto: "BTTS",
      opciones: [
        { key: "SI", label: "Sí", fn: (m) => m.ambos_marcan },
        { key: "NO", label: "No", fn: (m) => 100 - m.ambos_marcan },
      ],
    },
  },
  volleyball: {
    ML: {
      titulo: "Ganador del partido",
      corto: "ML",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m["1"] },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m["2"] },
      ],
    },
    SETS: {
      titulo: "Total de sets",
      corto: "Sets",
      opciones: [
        { key: "OVER", label: "Over 3.5", fn: (m) => m.over_35 },
        { key: "UNDER", label: "Under 3.5", fn: (m) => m.under_35 },
      ],
    },
  },
  handball: {
    "1X2": {
      titulo: "Resultado final (1X2)",
      corto: "1X2",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m["1"] },
        { key: "EMPATE", label: "Empate", fn: (m) => m.X },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m["2"] },
      ],
    },
    TOTAL: {
      titulo: "Total de goles",
      corto: "Total",
      opciones: [
        { key: "OVER", label: "Over", fn: (m) => m.over_25 },
        { key: "UNDER", label: "Under", fn: (m) => m.under_25 },
      ],
    },
  },
  mma: {
    ML: {
      titulo: "Ganador del combate",
      corto: "ML",
      opciones: [
        { key: "LOCAL", label: "Local", fn: (m) => m["1"] },
        { key: "VISITANTE", label: "Visitante", fn: (m) => m["2"] },
      ],
    },
  },
};

export function getMercados(sportId: string): Record<string, Mercado> {
  return MERCADOS_POR_DEPORTE[sportId] ?? MERCADOS_POR_DEPORTE.football;
}

export function getMercado(sportId: string, mkey: string): Mercado | null {
  return getMercados(sportId)[mkey] ?? null;
}

export function probDeSeleccion(
  sportId: string,
  mkey: string,
  skey: string,
  m: Probs,
): number {
  const cfg = getMercado(sportId, mkey);
  const o = cfg?.opciones.find((x) => x.key === skey);
  if (!o) return 0;
  const v = Number(o.fn(m));
  return Number.isFinite(v) ? v : 0;
}

export function etiquetaSeleccion(
  sportId: string,
  mkey: string,
  skey: string,
): string {
  return (
    getMercado(sportId, mkey)?.opciones.find((x) => x.key === skey)?.label ??
    skey
  );
}

export function verificarSeleccion(
  sportId: string,
  mercado: string,
  sel: string,
  home: number,
  away: number,
): boolean | null {
  const t = home + away;
  if (
    sportId === "football" ||
    sportId === "hockey" ||
    sportId === "handball"
  ) {
    switch (mercado) {
      case "1X2":
        return sel === "LOCAL"
          ? home > away
          : sel === "EMPATE"
            ? home === away
            : home < away;
      case "DOBLE":
        return sel === "1X"
          ? home >= away
          : sel === "12"
            ? home !== away
            : home <= away;
      case "BTTS": {
        const both = home > 0 && away > 0;
        return sel === "SI" ? both : !both;
      }
      case "GOLES_25":
      case "TOTAL":
        return sel === "OVER" ? t > 2.5 : t < 2.5;
      case "GOLES_35":
        return sel === "OVER" ? t > 3.5 : t < 3.5;
      case "DNB":
        return sel === "LOCAL" ? home > away : away > home;
      default:
        return null;
    }
  }
  if (
    sportId === "basketball" ||
    sportId === "baseball" ||
    sportId === "volleyball" ||
    sportId === "mma"
  ) {
    switch (mercado) {
      case "ML":
        return sel === "LOCAL" ? home > away : away > home;
      case "TOTAL":
        return sel === "OVER" ? t > 2.5 : t < 2.5;
      case "HANDICAP":
        return sel === "SI" ? home - away >= 6 : !(home - away >= 6);
      case "SETS":
        return sel === "OVER" ? t > 3.5 : t < 3.5;
      default:
        return null;
    }
  }
  return null;
}

/* ------------------------------------------------------------------ cuotas */
export const MARGEN_CASA = 0.07;
export const CUOTA_MIN = 1.01;
export const CUOTA_MAX = 100.0;

export function probACuota(p: number | null | undefined) {
  if (p == null || p <= 0) return CUOTA_MAX;
  if (p >= 99) p = 99;
  const c = (100 / p) * (1 - MARGEN_CASA);
  return Math.round(Math.max(CUOTA_MIN, Math.min(CUOTA_MAX, c)) * 100) / 100;
}
