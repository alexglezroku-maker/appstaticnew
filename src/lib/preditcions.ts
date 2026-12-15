import { apiSportsGet } from "./apisports";
import type { Sport } from "./sports";

export interface Prediction {
  winner: { id: number | null; name: string | null; comment: string | null };
  win_or_draw: boolean;
  under_over: string | null;
  goals: { home: string | null; away: string | null };
  advice: string | null;
  percent: { home: string; draw: string; away: string };
}

export async function getPrediction(
  sport: Sport,
  fixtureId: number,
): Promise<Prediction | null> {
  try {
    const data = await apiSportsGet<{ predictions: Prediction }[]>(
      sport,
      "predictions",
      { fixture: fixtureId },
      3600,
    );
    return data[0]?.predictions ?? null;
  } catch {
    return null;
  }
}
