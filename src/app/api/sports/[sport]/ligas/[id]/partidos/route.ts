import { getFixtures } from "@/lib/fixtures";
import { getSport } from "@/lib/sports";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(
  req: Request,
  ctx: { params: Promise<{ sport: string; id: string }> },
) {
  const { sport: sportId, id } = await ctx.params;
  const sport = getSport(sportId);
  if (!sport) {
    return Response.json({ error: "Deporte desconocido" }, { status: 404 });
  }

  const league = Number(id);
  if (!Number.isInteger(league)) {
    return Response.json({ error: "ID inválido" }, { status: 400 });
  }

  const season = Number(new URL(req.url).searchParams.get("season") ?? "");
  if (!Number.isInteger(season)) {
    return Response.json({ error: "Falta season" }, { status: 400 });
  }

  try {
    const partidos = await getFixtures(sport, league, season, 12);
    return Response.json(
      { partidos },
      { headers: { "Cache-Control": "private, max-age=30" } },
    );
  } catch (e) {
    console.error(
      "GET /api/sports/[sport]/ligas/[id]/partidos failed",
      e,
    );
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
