import { AnalisisError, getAnalisis } from "@/lib/analysis";
import { getCompeticion } from "@/lib/competitions";
import { getFixture } from "@/lib/fixtures";
import { getOdds, getLiveOdds } from "@/lib/odds";
import { getPrediction } from "@/lib/predictions";
import { getSport } from "@/lib/sports";
import { getSessionId } from "@/lib/session";
import { getTeamStats, getH2H } from "@/lib/apisports-stats";
import { simular } from "@/lib/model";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const url = new URL(req.url);
  const sportId = url.searchParams.get("sport");
  const liga = url.searchParams.get("liga") ?? "";

  if (sportId) {
    const sport = getSport(sportId);
    if (!sport) {
      return Response.json({ error: "Deporte desconocido" }, { status: 404 });
    }
    const mid = Number(id);
    if (!Number.isInteger(mid)) {
      return Response.json({ error: "ID inválido" }, { status: 400 });
    }

    try {
      const f = await getFixture(sport, mid);
      if (!f) {
        return Response.json(
          { error: "Partido no encontrado" },
          { status: 404 },
        );
      }

      const esLive = ["1H", "2H", "HT", "ET", "P", "LIVE"].includes(
        f.status.short,
      );
      const [odds, prediction] = await Promise.all([
        esLive ? getLiveOdds(sport, mid) : getOdds(sport, mid),
        getPrediction(sport, mid),
      ]);

      let prob = null;
      let homeStats = null;
      let awayStats = null;
      let h2h = null;
      if (f.league?.id && f.league?.season) {
        [homeStats, awayStats, h2h] = await Promise.all([
          getTeamStats(sport, f.home.id, f.league.id, f.league.season, "home"),
          getTeamStats(sport, f.away.id, f.league.id, f.league.season, "away"),
          getH2H(sport, f.home.id, f.away.id, 10),
        ]);
        if (homeStats && awayStats) {
          prob = simular(homeStats, awayStats, h2h, sportId);
        }
      }

      return Response.json(
        {
          mode: "basic",
          info: {
            matchId: f.id,
            home: f.home.name,
            away: f.away.name,
            homeCrest: f.home.logo,
            awayCrest: f.away.logo,
            utcDate: f.date,
            ligaNombre: f.league.name,
          },
          status: f.status,
          odds,
          prediction,
          prob,
          homeStats,
          awayStats,
          h2h,
          sportId,
        },
        { headers: { "Cache-Control": "private, max-age=30" } },
      );
    } catch (e) {
      console.error("GET /api/partido (sport) failed", e);
      return Response.json({ error: "Error interno" }, { status: 502 });
    }
  }

  const uid = await getSessionId();
  if (uid == null) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }
  const mid = Number(id);
  if (!Number.isInteger(mid) || !getCompeticion(liga)) {
    return Response.json({ error: "Parámetros inválidos" }, { status: 400 });
  }
  try {
    return Response.json(await getAnalisis(mid, liga, "football"), {
      headers: { "Cache-Control": "private, max-age=30" },
    });
  } catch (e) {
    if (e instanceof AnalisisError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    console.error("GET /api/partido failed", e);
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
