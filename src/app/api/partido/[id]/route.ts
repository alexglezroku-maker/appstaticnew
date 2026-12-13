import { AnalisisError, getAnalisis } from "@/lib/analysis";
import { getCompeticion } from "@/lib/competitions";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const liga = new URL(req.url).searchParams.get("liga") ?? "";
  const mid = Number(id);
  if (!Number.isInteger(mid) || !getCompeticion(liga)) {
    return Response.json({ error: "Parámetros inválidos" }, { status: 400 });
  }
  try {
    return Response.json(await getAnalisis(mid, liga));
  } catch (e) {
    const status = e instanceof AnalisisError ? e.status : 502;
    return Response.json({ error: (e as Error).message }, { status });
  }
}
