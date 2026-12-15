import { apiSportsGet } from "./apisports";
import type { Sport } from "./sports";
import type { TeamStats, H2H } from "./model";

interface ApiTeamStats {
  fixtures?: {
    played?: { total?: number; home?: number; away?: number };
  };
  goals?: {
    for?: {
      total?: { total?: number; home?: number; away?: number };
      average?: { home?: string; away?: string; total?: string };
    };
    against?: {
      total?: { total?: number; home?: number; away?: number };
      average?: { home?: string; away?: string; total?: string };
    };
  };
  points?: {
    for?: {
      total?: { total?: number; home?: number; away?: number };
      average?: { home?: string; away?: string; total?: string };
    };
    against?: {
      total?: { total?: number; home?: number; away?: number };
      average?: { home?: string; away?: string; total?: string };
    };
  };
  form?: string;
  league?: { position?: number };
  [key: string]: unknown;
}

function num(v: unknown): number | undefined {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export async function getTeamStats(
  sport: Sport,
  teamId: number,
  leagueId: number,
  season: number,
  cond: "home" | "away",
): Promise<TeamStats | null> {
  try {
    const data = await apiSportsGet<ApiTeamStats>(
      sport,
      "teams/statistics",
      { team: teamId, league: leagueId, season },
      7200,
    );

    const played = data.fixtures?.played?.total ?? 0;
    if (!played) return null;

    const forBlock = data.goals?.for ?? data.points?.for;
    const againstBlock = data.goals?.against ?? data.points?.against;

    const forTotal = num(forBlock?.total?.total) ?? 0;
    const againstTotal = num(againstBlock?.total?.total) ?? 0;

    const forAvg =
      cond === "home"
        ? num(forBlock?.average?.home)
        : num(forBlock?.average?.away);
    const againstAvg =
      cond === "home"
        ? num(againstBlock?.average?.home)
        : num(againstBlock?.average?.away);

    const form = data.form ?? "";
    const last5 = form.slice(-5).split("");
    let fp = 0;
    for (const ch of last5) {
      if (ch === "W") fp += 3;
      else if (ch === "D") fp += 1;
    }

    const ritmo =
      num((data as Record<string, unknown>).pace) ??
      num((data as Record<string, unknown>).possessions);
    const era = num((data as Record<string, unknown>).era);
    const whip = num((data as Record<string, unknown>).whip);
    const powerPlay =
      num((data as Record<string, unknown>).power_play) ??
      num((data as Record<string, unknown>).powerPlay);
    const penaltyKill =
      num((data as Record<string, unknown>).penalty_kill) ??
      num((data as Record<string, unknown>).penaltyKill);
    const savePct =
      num((data as Record<string, unknown>).save_pct) ??
      num((data as Record<string, unknown>).savePct);
    const descanso = num((data as Record<string, unknown>).rest_days);

    return {
      partidos: played,
      goles_favor: forAvg ?? forTotal / played,
      goles_contra: againstAvg ?? againstTotal / played,
      factor_forma: last5.length ? fp / 15 : 0.5,
      posicion: data.league?.position,
      factor_posicion: data.league?.position
        ? 1 - (data.league.position - 1) / Math.max(played - 1, 1)
        : undefined,
      gf_local: cond === "home" ? forAvg : undefined,
      gc_local: cond === "home" ? againstAvg : undefined,
      gf_visit: cond === "away" ? forAvg : undefined,
      gc_visit: cond === "away" ? againstAvg : undefined,
      ritmo,
      era,
      whip,
      powerPlay,
      penaltyKill,
      savePct,
      descanso,
    };
  } catch {
    return null;
  }
}

export async function getH2H(
  sport: Sport,
  teamA: number,
  teamB: number,
  limite = 10,
): Promise<H2H | null> {
  try {
    const data = await apiSportsGet<
      {
        teams: { home: { id: number }; away: { id: number } };
        goals: { home: number | null; away: number | null };
      }[]
    >(
      sport,
      "fixtures/headtohead",
      { h2h: `${teamA}-${teamB}`, last: limite },
      86400,
    );

    if (!data.length) return null;
    let wa = 0, wb = 0, dr = 0;
    for (const m of data) {
      const fh = m.goals.home ?? 0;
      const fa = m.goals.away ?? 0;
      const aLocal = m.teams.home.id === teamA;
      if (fh === fa) dr++;
      else if ((aLocal && fh > fa) || (!aLocal && fa > fh)) wa++;
      else wb++;
    }
    const t = data.length;
    return {
      partidos: t,
      wins_a: wa,
      wins_b: wb,
      draws: dr,
      win_rate_a: wa / t,
      win_rate_b: wb / t,
      draw_rate: dr / t,
    };
  } catch {
    return null;
  }
}
