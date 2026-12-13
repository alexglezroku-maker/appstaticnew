import { eq } from "drizzle-orm";
import { db } from "@/db";
import { predicciones, usuarios } from "@/db/schema";
import { ready } from "@/lib/ready";
import { clearSession, setSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await ready();
    const body = await req.json().catch(() => ({}));

    if (body.mode === "link") {
      const raw = String(body.id ?? "").replace(/\s/g, "");
      if (!/^-?\d{3,18}$/.test(raw)) {
        return Response.json({ error: "Escribe tu ID numérico (usa /whoami en el bot)" }, { status: 400 });
      }
      const id = Number(raw);
      if (!Number.isSafeInteger(id)) {
        return Response.json({ error: "ID inválido" }, { status: 400 });
      }
      const u = await db.select().from(usuarios).where(eq(usuarios.userId, id)).limit(1);
      let username = u[0]?.username ?? null;
      let found = !!u[0];
      if (!found) {
        const p = await db
          .select({ username: predicciones.username })
          .from(predicciones)
          .where(eq(predicciones.userId, id))
          .limit(1);
        if (p[0]) {
          found = true;
          username = p[0].username;
        }
      }
      if (!found) {
        return Response.json({ error: "No encontré ese ID. Revisa que sea el de tu cuenta del bot." }, { status: 404 });
      }
      await setSession(id);
      return Response.json({ ok: true, user: { id, username } });
    }

    if (body.mode === "new") {
      const username = String(body.username ?? "").trim().replace(/^@/, "");
      if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) {
        return Response.json({ error: "Usuario: 3-24 letras, números o _" }, { status: 400 });
      }
      if (!body.acepto) {
        return Response.json({ error: "Debes aceptar los términos" }, { status: 400 });
      }
      let id = 0;
      for (let i = 0; i < 5; i++) {
        id = -(1_000_000 + Math.floor(Math.random() * 2_000_000_000));
        const ex = await db.select().from(usuarios).where(eq(usuarios.userId, id)).limit(1);
        if (!ex[0]) break;
      }
      await db.insert(usuarios).values({
        userId: id,
        username,
        aceptadoEn: new Date().toISOString(),
      });
      await setSession(id);
      return Response.json({ ok: true, user: { id, username } });
    }

    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function DELETE() {
  await clearSession();
  return Response.json({ ok: true });
}
