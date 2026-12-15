import { apiSportsGet } from "./apisports";
import type { Sport } from "./sports";

export interface Pais {
  name: string;
  code: string | null;
  flag: string | null;
}

export interface Competicion {
  id: number;
  name: string;
  type: string;
  logo: string | null;
  country: Pais;
  seasons: number[];
}

export async function getPaises(sport: Sport): Promise<Pais[]> {
  const data = await apiSportsGet<Pais[]>(sport, "countries", {}, 86400);
  return (data ?? [])
    .filter((p) => p && p.name)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCompeticiones(
  sport: Sport,
  country: string,
): Promise<Competicion[]> {
  const data = await apiSportsGet<
    { league: Competicion; country: Pais; seasons: { year: number }[] }[]
  >(sport, "leagues", { country }, 86400);

  return (data ?? [])
    .map((d) => ({
      ...d.league,
      country: d.country,
      seasons: (d.seasons ?? []).map((s) => s.year),
    }))
    .filter((c) => c.id && c.name)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCompeticionById(
  sport: Sport,
  id: number,
  season: number,
): Promise<Competicion | null> {
  const data = await apiSportsGet<
    { league: Competicion; country: Pais; seasons: { year: number }[] }[]
  >(sport, "leagues", { id, season }, 86400);

  const d = data[0];
  if (!d) return null;
  return {
    ...d.league,
    country: d.country,
    seasons: (d.seasons ?? []).map((s) => s.year),
  };
}
