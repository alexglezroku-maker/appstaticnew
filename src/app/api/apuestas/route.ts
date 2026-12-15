import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { predicciones } from "@/db/schema";
import { AnalisisError, getAnalisis } from "@/lib/analysis";
import { getCompeticion, limpiarNombre } from "@/lib/competitions";
import { getFixture } from "@/lib/fixtures";
import { getMatchesByIds } from "@/lib/football";
import { getSport } from "@/lib/sports";
import {
  etiquetaSeleccion,
  getMercado,
  probACuota,
  probDeSeleccion,
  verificarSeleccion,
} from "@/lib/markets-sports";
import { ready } from "@/lib/ready";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET() {
  const uid = await getSessionId();
  if (uid == null)
    return Response.json({ error: "No autenticado" }, { status: 401 });

  try {
    await ready();
    const rows = await db
      .select()
      .from(predicciones)
      .where(eq(predicciones.userId, uid))
      .orderBy(desc(predicciones.id))
      .limit(60);

    const pend = rows.filter((r) => r.estado === "pendiente" && r.matchId);

    const futbolIds = [
      ...new Set(
        pend
          .filter((r) => (r.liga ?? "football") === "football")
          .map((r) => r.matchId as number),
      ),
    ].slice(0, 30);

    const otros = pend.filter((r) => (r.liga ?? "football") !== "football");
    const porDeporte = new Map<string, number[]>();
    for (const r of otros) {
      const sid = r.liga ?? "football";
      const arr = porDeporte.get(sid) ?? [];
      arr.push(r.matchId as number);
      porDeporte.set(sid, arr);
    }

    const [matchesFutbol, ...matchesOtros] = await Promise.all([
      getMatchesByIds(futbolIds),
      ...Array.from(porDeporte.entries()).map(async ([sid, ids]) => {
        const sport = getSport(sid);
        if (!sport) return { sid, fixtures: [] as Awaited<ReturnType<typeof getFixture>>[] };
        const fixtures = await Promise.all(ids.map((id) => getFixture(sport, id)));
        return { sid, fixtures };
      }),
    ]);

    const byIdFutbol = new Map(matchesFutbol.map((m) => [m.id, m]));
    const byIdOtros = new Map<
      string,
      Map<number, NonNullable<Awaited<ReturnType<typeof getFixture>>>>
    >();
    for (const { sid, fixtures } of matchesOtros) {
      const map = new Map<number, NonNullable<Awaited<ReturnType<typeof getFixture>>>>();
      for (const f of fixtures) if (f) map.set(f.id, f);
      byIdOtros.set(sid, map);
    }

    const items = [];
    for (const r of rows) {
      let estado = r.estado ?? "pendiente";
      let resultado = r.resultadoReal;
      let live: {
        status: string;
        fh: number | null;
        fa: number | null;
        utcDate: string;
      } | null = null;

      const sportId = r.liga ?? "football";

      if (estado === "pendiente" && r.matchId) {
        if (sportId === "football") {
          const m = byIdFutbol.get(r.matchId);
          if (m) {
            const fh = m.score?.fullTime?.home ?? null;
            const fa = m.score?.fullTime?.away ?? null;
            live = { status: m.status, fh, fa, utcDate: m.utcDate };
            if (
              m.status === "FINISHED" &&
              fh != null &&
              fa != null &&
              r.mercado &&
              r.seleccion
            ) {
              const ok = verificarSeleccion(
                "football",
                r.mercado,
                r.seleccion,
                fh,
                fa,
              );
              if (ok !== null) {
                estado = ok ? "acierto" : "fallo";
                resultado = `${fh}-${fa}`;
                await updateVerificacion(r.id, estado, resultado);
              }
            }
          }
        } else {
          const map = byIdOtros.get(sportId);
          const f = map?.get(r.matchId);
          if (f) {
            const fh = f.score?.fulltime?.home ?? null;
            const fa = f.score?.fulltime?.away ?? null;
            live = { status: f.status.short, fh, fa, utcDate: f.date };
            const finished = ["FT", "AET", "PEN"].includes(f.status.short);
            if (
              finished &&
              fh != null &&
              fa != null &&
              r.mercado &&
              r.seleccion
            ) {
              const ok = verificarSeleccion(
                sportId,
                r.mercado,
                r.seleccion,
                fh,
                fa,
              );
              if (ok !== null) {
                estado = ok ? "acierto" : "fallo";
                resultado = `${fh}-${fa}`;
                await updateVerificacion(r.id, estado, resultado);
              }
            }
          }
        }
      }

      const comp = getCompeticion(r.liga);
      items.push({
        id: r.id,
        matchId: r.matchId,
        local: r.local,
        visitante: r.visitante,
        fecha: r.fecha,
        liga: r.liga,
        ligaNombre: comp?.nombre ?? limpiarNombre(r.ligaNombre),
        mercado: r.mercado,
        mercadoCorto: getMercado(sportId, r.mercado ?? "")?.corto ?? r.mercado,
        seleccion: r.seleccion,
        seleccionLabel: etiquetaSeleccion(
          sportId,
          r.mercado ?? "",
          r.seleccion ?? "",
        ),
        cuota: r.cuota,
        prob: r.probSeleccion,
        estado,
        resultado,
        live: estado === "pendiente" ? live : null,
      });
    }
    return Response.json({ items });
  } catch (e) {
    console.error("GET /api/apuestas failed", e);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}

async function updateVerificacion(id: number, estado: string, resultado: string) {
  try {
    await db
      .update(predicciones)
      .set({
        estado,
        resultadoReal: resultado,
        verificadoEn: new Date().toISOString(),
        notificado: 1,
      })
      .where(
        and(eq(predicciones.id, id), eq(predicciones.estado, "pendiente")),
      );
  } catch (e) {
    console.error("verificar update failed", e);
  }
}

export async function POST(req: Request) {
  const uid = await getSessionId();
  if (uid == null)
    return Response.json(
      { error: "Inicia sesión para registrar apuestas" },
      { status: 401 },
    );

  try {
    await ready();
    const b = await req.json().catch(() => ({}));
    const matchId = Number(b.matchId);
    const sportId = String(b.sportId ?? "football");
    const liga = String(b.liga ?? "");
    const mercado = String(b.mercado ?? "");
    const seleccion = String(b.seleccion ?? "");
    const cuotaCasa = Number(b.cuotaCasa);

    if (!Number.isInteger(matchId) || !getMercado(sportId, mercado)) {
      return Response.json({ error: "Datos inválidos" }, { status: 400 });
    }
    if (
      !getMercado(sportId, mercado)?.opciones.some((o) => o.key === seleccion)
    ) {
      return Response.json({ error: "Selección inválida" }, { status: 400 });
    }

    let probModelo = 50;
    let infoLocal = "";
    let infoVisitante = "";
    let ligaNombre = "";
    let fecha = "";

    if (sportId === "football") {
      if (!getCompeticion(liga)) {
        return Response.json({ error: "Liga inválida" }, { status: 400 });
      }
      const a = await getAnalisis(matchId, liga, "football");
      if (new Date(a.info.utcDate).getTime() <= Date.now()) {
        return Response.json({ error: "El partido ya comenzó" }, { status: 409 });
      }
      probModelo = probDeSeleccion("football", mercado, seleccion, a.prob);
      infoLocal = a.info.home;
      infoVisitante = a.info.away;
      ligaNombre = a.info.ligaNombre;
      fecha = a.info.fecha;
    } else {
      const sport = getSport(sportId);
      if (!sport) {
        return Response.json({ error: "Deporte inválido" }, { status: 400 });
      }
      const f = await getFixture(sport, matchId);
      if (!f) {
        return Response.json({ error: "Partido no encontrado" }, { status: 404 });
      }
      if (["1H", "2H", "HT", "ET", "P", "LIVE"].includes(f.status.short)) {
        return Response.json({ error: "El partido ya comenzó" }, { status: 409 });
      }
      infoLocal = f.home.name;
      infoVisitante = f.away.name;
      ligaNombre = f.league.name;
      fecha = f.date;
    }

    const dup = await db
      .select({ id: predicciones.id })
      .from(predicciones)
      .where(
        and(
          eq(predicciones.userId, uid),
          eq(predicciones.matchId, matchId),
          eq(predicciones.mercado, mercado),
          eq(predicciones.seleccion, seleccion),
          eq(predicciones.estado, "pendiente"),
        ),
      )
      .limit(1);
    if (dup[0])
      return Response.json(
        { error: "Ya registraste esta apuesta" },
        { status: 409 },
      );

    const cuotaFinal =
      Number.isFinite(cuotaCasa) && cuotaCasa > 1
        ? cuotaCasa
        : probACuota(probModelo);

    const me = await db
      .select({ u: predicciones.username })
      .from(predicciones)
      .where(eq(predicciones.userId, uid))
      .limit(1);

    const ins = await db
      .insert(predicciones)
      .values({
        userId: uid,
        username: me[0]?.u ?? null,
        matchId,
        liga: sportId === "football" ? liga : sportId,
        ligaNombre,
        local: infoLocal,
        visitante: infoVisitante,
        fecha,
        mercado,
        seleccion,
        cuota: cuotaFinal,
        probSeleccion: probModelo,
        estado: "pendiente",
        creadaEn: new Date().toISOString(),
      })
      .returning({ id: predicciones.id });

    return Response.json({
      ok: true,
      id: ins[0].id,
      cuota: cuotaFinal,
      prob: probModelo,
    });
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "23505") {
      return Response.json(
        { error: "Ya registraste esta apuesta" },
        { status: 409 },
      );
    }
    if (e instanceof AnalisisError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    console.error("POST /api/apuestas failed", e);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
