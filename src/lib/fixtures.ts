import { apiSportsGet } from "./apisports";
import type { Sport } from "./sports";

export interface FixtureTeam {
  id: number;
  name: string;
  logo: string | null;
}

export interface Fixture {
  id: number;
  date: string;
  status: { short: string; long: string };
  home: FixtureTeam;
  away: FixtureTeam;
  league: { id: number; name: string; logo: string | null; season: number };
  score?: {
    fulltime?: { home: number | null; away: number | null };
  };
}

export async function getFixtures(
  sport: Sport,
  league: number,
  season: number,
  limit = 12,
): Promise<Fixture[]> {
  try {
    const data = await apiSportsGet<Fixture[]>(
      sport,
      "fixtures",
      { league, season, next: limit },
      600,
    );
    return data
      .filter((f) => f.date && f.home?.name && f.away?.name)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, limit);
  } catch {
    return [];
  }
}

export async function getFixture(sport: Sport, id: number): Promise<Fixture | null> {
  try {
    const data = await apiSportsGet<Fixture[]>(sport, "fixtures", { id }, 60);
    return data[0] ?? null;
  } catch {
    return null;
  }
}
