import { backtest, type BacktestCase } from "@/lib/backtest";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const uid = await getSessionId();
  if (uid == null) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }
  try {
    const b = await req.json();
    const sportId = String(b.sportId ?? "football");
    const cases = (b.cases ?? []) as BacktestCase[];
    if (!Array.isArray(cases) || cases.length === 0) {
      return Response.json({ error: "Sin casos" }, { status: 400 });
    }
    const result = backtest(cases, sportId);
    return Response.json({ result });
  } catch (e) {
    console.error("POST /api/backtest failed", e);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
