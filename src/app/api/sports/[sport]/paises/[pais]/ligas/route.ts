import { getCompeticiones } from "@/lib/catalog";
import { getSport } from "@/lib/sports";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ sport: string; pais: string }> },
) {
  const { sport: sportId, pais } = await ctx.params;
  const sport = getSport(sportId);
  if (!sport) {
    return Response.json({ error: "Deporte desconocido" }, { status: 404 });
  }
  try {
    const competiciones = await getCompeticiones(
      sport,
      decodeURIComponent(pais),
    );
    return Response.json({ competiciones });
  } catch (e) {
    console.error("GET /api/sports/[sport]/paises/[pais]/ligas failed", e);
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
