import { apiSportsGet } from "./apisports";
import type { Sport } from "./sports";

export interface Bookmaker {
  id: number;
  name: string;
}

export interface Bet {
  id: number;
  name: string;
  values: { value: string; odd: string }[];
}

export interface OddsFixture {
  league: { id: number; name: string; season: number };
  fixture: { id: number; date: string; status: { short: string } };
  bookmakers: { id: number; name: string; bets: Bet[] }[];
}

export async function getOdds(
  sport: Sport,
  fixtureId: number,
): Promise<OddsFixture | null> {
  try {
    const data = await apiSportsGet<OddsFixture[]>(
      sport,
      "odds",
      { fixture: fixtureId },
      1800,
    );
    return data[0] ?? null;
  } catch {
    return null;
  }
}

export async function getLiveOdds(
  sport: Sport,
  fixtureId: number,
): Promise<OddsFixture | null> {
  try {
    const data = await apiSportsGet<OddsFixture[]>(
      sport,
      "odds/live",
      { fixture: fixtureId },
      60,
    );
    return data[0] ?? null;
  } catch {
    return null;
  }
}

export const MERCADO_MAP: Record<string, string> = {
  "Match Winner": "1X2",
  "Home/Away": "DNB",
  "Both Teams Score": "BTTS",
  "Goals Over/Under": "GOLES_25",
  "Double Chance": "DOBLE",
  Handicap: "AH_L_M1",
};

export function findOdd(
  odds: OddsFixture | null,
  mercadoApi: string,
  selection: string,
  bookmakerId?: number,
): number | null {
  if (!odds) return null;
  const books = bookmakerId
    ? odds.bookmakers.filter((b) => b.id === bookmakerId)
    : odds.bookmakers;
  for (const b of books) {
    const bet = b.bets.find((x) => x.name === mercadoApi);
    if (!bet) continue;
    const v = bet.values.find(
      (x) => x.value.toLowerCase() === selection.toLowerCase(),
    );
    if (v) {
      const n = Number(v.odd);
      if (Number.isFinite(n) && n > 1) return n;
    }
  }
  return null;
}

export function averageOdd(
  odds: OddsFixture | null,
  mercadoApi: string,
  selection: string,
): number | null {
  if (!odds) return null;
  const vals: number[] = [];
  for (const b of odds.bookmakers) {
    const bet = b.bets.find((x) => x.name === mercadoApi);
    if (!bet) continue;
    const v = bet.values.find(
      (x) => x.value.toLowerCase() === selection.toLowerCase(),
    );
    const n = v ? Number(v.odd) : NaN;
    if (Number.isFinite(n) && n > 1) vals.push(n);
  }
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function probImplicita(odd: number): number {
  return odd > 0 ? 100 / odd : 0;
}
