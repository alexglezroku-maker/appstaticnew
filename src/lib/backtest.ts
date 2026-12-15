import { getSportModel } from "./sport-config";
import { simular, type TeamStats, type H2H, type Probs } from "./model";

export interface BacktestCase {
  homeStats: TeamStats;
  awayStats: TeamStats;
  h2h: H2H | null;
  resultado: "1" | "X" | "2";
  homeScore?: number;
  awayScore?: number;
}

export interface BacktestResult {
  n: number;
  brier: number;
  logLoss: number;
  accuracy: number;
  brierOver25: number;
}

export function backtest(
  cases: BacktestCase[],
  sportId: string,
): BacktestResult {
  const cfg = getSportModel(sportId);
  void cfg;
  let brier = 0;
  let logLoss = 0;
  let correct = 0;
  let brierOver25 = 0;
  let nOver25 = 0;

  for (const c of cases) {
    const prob: Probs = simular(c.homeStats, c.awayStats, c.h2h, sportId);

    const p1 = prob["1"] / 100;
    const pX = prob.X / 100;
    const p2 = prob["2"] / 100;

    const y1 = c.resultado === "1" ? 1 : 0;
    const yX = c.resultado === "X" ? 1 : 0;
    const y2 = c.resultado === "2" ? 1 : 0;

    brier += (p1 - y1) ** 2 + (pX - yX) ** 2 + (p2 - y2) ** 2;

    const pReal = c.resultado === "1" ? p1 : c.resultado === "X" ? pX : p2;
    logLoss += -Math.log(Math.max(pReal, 1e-9));

    const pred = p1 >= pX && p1 >= p2 ? "1" : pX >= p2 ? "X" : "2";
    if (pred === c.resultado) correct++;

    if (c.homeScore != null && c.awayScore != null) {
      const realOver = c.homeScore + c.awayScore > 2.5 ? 1 : 0;
      const pOver = prob.over_25 / 100;
      brierOver25 += (pOver - realOver) ** 2;
      nOver25++;
    }
  }

  const n = cases.length || 1;
  return {
    n: cases.length,
    brier: brier / n,
    logLoss: logLoss / n,
    accuracy: (correct / n) * 100,
    brierOver25: nOver25 ? brierOver25 / nOver25 : 0,
  };
}

export function trainTestSplit(
  cases: BacktestCase[],
  trainRatio = 0.7,
): { train: BacktestCase[]; test: BacktestCase[] } {
  const cut = Math.floor(cases.length * trainRatio);
  return { train: cases.slice(0, cut), test: cases.slice(cut) };
}
