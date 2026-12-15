// Zona horaria única para toda la app. Cambia aquí si tu público es otro.
export const TZ = "Europe/Madrid";

export const hora = (iso: string) =>
  new Date(iso).toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  });

export const diaLargo = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "?";

  const fmt = (x: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(x);

  const hoy = new Date();
  const man = new Date(Date.now() + 86400000);
  if (fmt(d) === fmt(hoy)) return "Hoy";
  if (fmt(d) === fmt(man)) return "Mañana";

  return new Intl.DateTimeFormat("es", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(d);
};

export const fechaLocal = (iso: string) =>
  new Intl.DateTimeFormat("es", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  }).format(new Date(iso));

export const fechaAjustada = (iso: string) => {
  const d = new Date(new Date(iso).getTime() - 4 * 3600000);
  if (isNaN(d.getTime())) return "?";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
};

export const tzLabel = (iso: string) => {
  const parts = new Intl.DateTimeFormat("es", {
    timeZone: TZ,
    timeZoneName: "short",
  }).formatToParts(new Date(iso));
  return parts.find((p) => p.type === "timeZoneName")?.value ?? "";
};
