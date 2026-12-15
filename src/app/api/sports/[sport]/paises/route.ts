import { getPaises } from "@/lib/catalog";
import { getSport } from "@/lib/sports";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ sport: string }> },
) {
  const { sport: sportId } = await ctx.params;
  const sport = getSport(sportId);
  if (!sport) {
    return Response.json({ error: "Deporte desconocido" }, { status: 404 });
  }
  try {
    const paises = await getPaises(sport);
    return Response.json({ paises });
  } catch (e) {
    console.error("GET /api/sports/[sport]/paises failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
