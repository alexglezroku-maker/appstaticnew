// Script para generar BacktestCase desde API-Sports.
// Uso: npx tsx src/lib/backtest-script.ts <sport> <league> <season>
// Requiere las env vars de API-Sports.

import { apiSportsGet } from "./apisports";
import { getSport, type Sport } from "./sports";
import { getTeamStats, getH2H } from "./apisports-stats";
import { backtest, type BacktestCase } from "./backtest";

interface FixtureResult {
  id: number;
  date: string;
  status: { short: string };
  home: { id: number };
  away: { id: number };
  goals: { home: number | null; away: number | null };
  league: { id: number; season: number };
}

async function main() {
  const [, , sportId = "football", leagueStr = "", seasonStr = ""] = process.argv;
  const sport: Sport | null = getSport(sportId);
  if (!sport) throw new Error(`Deporte desconocido: ${sportId}`);
  const league = Number(leagueStr);
  const season = Number(seasonStr);
  if (!Number.isInteger(league) || !Number.isInteger(season)) {
    throw new Error("Uso: tsx backtest-script.ts <sport> <league> <season>");
  }

  const fixtures = await apiSportsGet<FixtureResult[]>(
    sport,
    "fixtures",
    { league, season, status: "FT" },
    86400,
  );

  const casos: BacktestCase[] = [];
  for (const f of fixtures.slice(0, 100)) {
    if (f.goals.home == null || f.goals.away == null) continue;
    const [sl, sv, h2h] = await Promise.all([
      getTeamStats(sport, f.home.id, league, season, "home"),
      getTeamStats(sport, f.away.id, league, season, "away"),
      getH2H(sport, f.home.id, f.away.id, 10),
    ]);
    if (!sl || !sv) continue;
    const resultado =
      f.goals.home > f.goals.away
        ? "1"
        : f.goals.home === f.goals.away
          ? "X"
          : "2";
    casos.push({
      homeStats: sl,
      awayStats: sv,
      h2h,
      resultado,
      homeScore: f.goals.home,
      awayScore: f.goals.away,
    });
  }

  const res = backtest(casos, sportId);
  console.log(
    JSON.stringify(
      { sportId, league, season, casos: casos.length, res },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
