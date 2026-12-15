// Gemini por REST (sin dependencias). Solo explica números ya calculados.
// El modelo preferido va primero; el resto son fallbacks.
const MODELOS = [
  "gemini-3.8-flash",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-flash-latest",
];

export async function gemini(prompt: string): Promise<string | null> {
  const key = process.env.GEMINI_KEY;
  if (!key) {
    console.warn("[gemini] GEMINI_KEY no definida");
    return null;
  }

  for (const m of MODELOS) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
          signal: AbortSignal.timeout(15000),
        },
      );

      if (!r.ok) {
        const txt = await r.text().catch(() => "");
        console.warn(`[gemini] ${m} → ${r.status} ${txt.slice(0, 200)}`);
        continue;
      }

      const j = await r.json();
      const t = j?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof t === "string" && t.trim()) {
        return t.trim();
      }

      console.warn(`[gemini] ${m} → respuesta vacía`, j);
    } catch (e) {
      console.warn(`[gemini] ${m} → error`, e);
    }
  }

  return null;
}
