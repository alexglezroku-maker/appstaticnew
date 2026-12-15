import { enabledSports } from "@/lib/sports";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    sports: enabledSports().map((s) => ({
      id: s.id,
      nombre: s.nombre,
      emoji: s.emoji,
    })),
  });
}
