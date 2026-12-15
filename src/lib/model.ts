// Modelo por deporte.
// - Fútbol: Dixon-Coles clásico.
// - Baloncesto: Poisson bivariado con ritmo y eficiencia.
// - Béisbol: Poisson bivariado con pitcher y parque.
// - Hockey: Dixon-Coles con power play y portero.
// - Voleibol: Poisson bivariado de sets.
// - Balonmano: Poisson bivariado de goles.
// - MMA: modelo de probabilidad de victoria (softmax).

import { getSportModel, type SportModelConfig } from "./sport-config";

export interface TeamStats {
  partidos: number;
  goles_favor: number;
  goles_contra: number;
  factor_forma: number;
  puntos_ponderados?: number;
  posicion?: number;
  puntos?: number;
  factor_posicion?: number;
  gf_local?: number;
  gc_local?: number;
  gf_visit?: number;
  gc_visit?: number;

  ritmo?: number;
  era?: number;
  whip?: number;
  powerPlay?: number;
  penaltyKill?: number;
  savePct?: number;
  descanso?: number;
}

export interface H2H {
  partidos: number;
  wins_a: number;
  wins_b: number;
  draws: number;
  win_rate_a: number;
  win_rate_b: number;
  draw_rate: number;
}

export interface Probs {
  "1": number;
  X: number;
  "2": number;
  over_05: number;
  under_05: number;
  over_15: number;
  under_15: number;
  over_25: number;
  under_25: number;
  over_35: number;
  under_35: number;
  ambos_marcan: number;
  win_nil_local: number;
  win_nil_visitante: number;
  dnb_local: number;
  dnb_visitante: number;
  ah_l_menos1: number;
  ah_v_menos1: number;
  xg_local: number;
  xg_visitante: number;
  xg_total: number;
  goles_total_medio: number;
}

function pmf(k: number, lam: number) {
  if (lam <= 0) return k === 0 ? 1 : 0;
  let f = 1;
  for (let i = 2; i <= k; i++) f *= i;
  return (Math.exp(-lam) * Math.pow(lam, k)) / f;
}

function dcMatrix(ll: number, lv: number, rho: number, maxScore: number) {
  const P: number[][] = [];
  const pl = Array.from({ length: maxScore + 1 }, (_, i) => pmf(i, ll));
  const pv = Array.from({ length: maxScore + 1 }, (_, i) => pmf(i, lv));
  for (let i = 0; i <= maxScore; i++) {
    P.push([]);
    for (let j = 0; j <= maxScore; j++) P[i].push(pl[i] * pv[j]);
  }
  if (rho !== 0 && maxScore >= 1) {
    P[0][0] *= 1 - ll * lv * rho;
    P[0][1] *= 1 + ll * rho;
    P[1][0] *= 1 + lv * rho;
    P[1][1] *= 1 - rho;
  }
  let s = 0;
  for (const r of P) {
    for (let j = 0; j < r.length; j++) {
      if (r[j] < 0) r[j] = 0;
      s += r[j];
    }
  }
  return P.map((r) => r.map((v) => v / s));
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function calcularEsperados(
  sl: TeamStats,
  sv: TeamStats,
  h2h: H2H | null,
  cfg: SportModelConfig,
): { ll: number; lv: number } {
  const w = cfg.weights;
  const low = cfg.lowScoring;

  let ll = sl.goles_favor * 0.58 + sv.goles_contra * 0.42 + (low ? 0.1 : 0);
  let lv = sv.goles_favor * 0.58 + sl.goles_contra * 0.42 + (low ? 0.1 : 0);

  const ffL = sl.factor_forma ?? 0.5;
  const ffV = sv.factor_forma ?? 0.5;
  ll *= 1 + (ffL - 0.5) * w.form * 2;
  lv *= 1 + (ffV - 0.5) * w.form * 2;

  if (sl.factor_posicion !== undefined)
    ll *= 1 + (sl.factor_posicion - 0.5) * w.position * 2;
  if (sv.factor_posicion !== undefined)
    lv *= 1 + (sv.factor_posicion - 0.5) * w.position * 2;

  if (
    cfg.extras.homeSplit &&
    sl.gf_local !== undefined &&
    sv.gf_visit !== undefined
  ) {
    const hs = cfg.extras.homeSplit;
    ll = (ll + sl.gf_local * hs) / (1 + hs);
    lv = (lv + sv.gf_visit * hs) / (1 + hs);
  }

  if (h2h) {
    ll *= 1 + ((h2h.win_rate_a ?? 0.33) - 0.33) * w.h2h * 2;
    lv *= 1 + ((h2h.win_rate_b ?? 0.33) - 0.33) * w.h2h * 2;
  }

  ll *= 1 + cfg.homeAdvantage * 0.1;

  if (cfg.extras.pace && sl.ritmo && sv.ritmo) {
    const pace = (sl.ritmo + sv.ritmo) / 2;
    const paceRef = 100;
    const factor = 1 + ((pace - paceRef) / paceRef) * cfg.extras.pace;
    ll *= factor;
    lv *= factor;
  }
  if (cfg.extras.pitcher) {
    if (sv.era !== undefined) {
      const eraRef = 4.0;
      ll *= 1 + ((sv.era - eraRef) / eraRef) * cfg.extras.pitcher;
    }
    if (sl.era !== undefined) {
      const eraRef = 4.0;
      lv *= 1 + ((sl.era - eraRef) / eraRef) * cfg.extras.pitcher;
    }
  }
  if (cfg.extras.powerPlay) {
    if (sl.powerPlay !== undefined && sv.penaltyKill !== undefined) {
      ll *= 1 + ((sl.powerPlay - 20) / 100) * cfg.extras.powerPlay;
    }
    if (sv.powerPlay !== undefined && sl.penaltyKill !== undefined) {
      lv *= 1 + ((sv.powerPlay - 20) / 100) * cfg.extras.powerPlay;
    }
  }
  if (cfg.extras.rest && sl.descanso !== undefined && sv.descanso !== undefined) {
    const rL = sl.descanso < 3 ? 0.95 : 1;
    const rV = sv.descanso < 3 ? 0.95 : 1;
    ll *= rL;
    lv *= rV;
  }

  const minXg = low ? 0.25 : 1;
  const maxXg = low ? 4 : cfg.maxScore * 0.7;
  ll = clamp(ll, minXg, maxXg);
  lv = clamp(lv, minXg, maxXg);

  return { ll, lv };
}

function simularMatriz(
  sl: TeamStats,
  sv: TeamStats,
  h2h: H2H | null,
  cfg: SportModelConfig,
): Probs {
  const { ll, lv } = calcularEsperados(sl, sv, h2h, cfg);
  const P = dcMatrix(ll, lv, cfg.rho, cfg.maxScore);

  let pL = 0, pX = 0, pV = 0;
  let o05 = 0, o15 = 0, o25 = 0, o35 = 0;
  let btts = 0, wnL = 0, wnV = 0, ahL = 0, ahV = 0;
  let eg = 0;

  for (let i = 0; i < P.length; i++) {
    for (let j = 0; j < P[i].length; j++) {
      const p = P[i][j];
      const t = i + j;
      if (i > j) pL += p;
      else if (i === j) pX += p;
      else pV += p;
      if (t > 0.5) o05 += p;
      if (t > 1.5) o15 += p;
      if (t > 2.5) o25 += p;
      if (t > 3.5) o35 += p;
      if (i > 0 && j > 0) btts += p;
      if (i > 0 && j === 0) wnL += p;
      if (j > 0 && i === 0) wnV += p;
      if (i - j >= 2) ahL += p;
      if (j - i >= 2) ahV += p;
      eg += p * t;
    }
  }

  const noDraw = Math.max(1 - pX, 0.001);
  const c = (x: number) => x * 100;

  return {
    "1": c(pL), X: c(pX), "2": c(pV),
    over_05: c(o05), under_05: c(1 - o05),
    over_15: c(o15), under_15: c(1 - o15),
    over_25: c(o25), under_25: c(1 - o25),
    over_35: c(o35), under_35: c(1 - o35),
    ambos_marcan: c(btts),
    win_nil_local: c(wnL), win_nil_visitante: c(wnV),
    dnb_local: c(pL / noDraw), dnb_visitante: c(pV / noDraw),
    ah_l_menos1: c(ahL), ah_v_menos1: c(ahV),
    xg_local: ll, xg_visitante: lv, xg_total: ll + lv,
    goles_total_medio: eg,
  };
}

function simularMMA(
  sl: TeamStats,
  sv: TeamStats,
  h2h: H2H | null,
  cfg: SportModelConfig,
): Probs {
  const w = cfg.weights;

  const wrL = sl.goles_favor / Math.max(sl.partidos, 1);
  const wrV = sv.goles_favor / Math.max(sv.partidos, 1);
  let sL = wrL * w.attack + (sl.factor_forma ?? 0.5) * w.form;
  let sV = wrV * w.attack + (sv.factor_forma ?? 0.5) * w.form;

  if (h2h) {
    sL += (h2h.win_rate_a ?? 0.5) * w.h2h;
    sV += (h2h.win_rate_b ?? 0.5) * w.h2h;
  }

  sL *= 1 + cfg.homeAdvantage * 0.1;

  const expL = Math.exp(sL * 3);
  const expV = Math.exp(sV * 3);
  const pL = expL / (expL + expV);
  const pV = 1 - pL;
  const c = (x: number) => x * 100;

  return {
    "1": c(pL), X: 0, "2": c(pV),
    over_05: 50, under_05: 50,
    over_15: 50, under_15: 50,
    over_25: 50, under_25: 50,
    over_35: 50, under_35: 50,
    ambos_marcan: 50,
    win_nil_local: c(pL), win_nil_visitante: c(pV),
    dnb_local: c(pL), dnb_visitante: c(pV),
    ah_l_menos1: c(pL), ah_v_menos1: c(pV),
    xg_local: sL, xg_visitante: sV, xg_total: sL + sV,
    goles_total_medio: 0,
  };
}

export function simular(
  sl: TeamStats,
  sv: TeamStats,
  h2h: H2H | null,
  sportId = "football",
): Probs {
  const cfg = getSportModel(sportId);
  if (sportId === "mma") return simularMMA(sl, sv, h2h, cfg);
  return simularMatriz(sl, sv, h2h, cfg);
}
