export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    tarjeta: process.env.TARJETA || "",
    confirmacion: process.env.NUM_VERIFICACION || "",
    sugerida: Number(process.env.DONACION_SUGERIDA || "100"),
  });
}
