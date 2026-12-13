"use client";

import { useEffect, useState } from "react";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/**
 * Logo de equipo / competición.
 * - Fondo adaptativo según luminancia del escudo (los blancos ya no se pierden).
 * - Mientras se calcula la luminancia, fondo neutro con borde sutil.
 * - Fallback a iniciales si la imagen falla.
 */
export default function Crest({
  src,
  name,
  size = 40,
  className = "",
}: {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [light, setLight] = useState<boolean | null>(null);

  // Reinicia el estado si cambia el src
  useEffect(() => {
    setFailed(false);
    setLight(null);
  }, [src]);

  const pad = Math.max(3, Math.round(size * 0.12));
  const radius = Math.round(size * 0.3);

  // Fondo: si el escudo es claro, usamos fondo oscuro; si es oscuro, fondo claro.
  const bgClass =
    light === null
      ? "bg-ink-800 ring-1 ring-line"
      : light
        ? "bg-ink-900 ring-1 ring-line"
        : "bg-slate-100/95";

  return (
    <span
      className={`inline-grid shrink-0 place-items-center overflow-hidden shadow-[0_6px_20px_-8px_rgba(34,211,238,0.35)] ${bgClass} ${className}`}
      style={{ width: size, height: size, padding: pad, borderRadius: radius }}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          crossOrigin="anonymous"
          onLoad={(e) => {
            // Calcula luminancia media en un canvas pequeño
            try {
              const img = e.currentTarget;
              const c = document.createElement("canvas");
              const s = 16;
              c.width = s;
              c.height = s;
              const ctx = c.getContext("2d");
              if (!ctx) return;
              ctx.drawImage(img, 0, 0, s, s);
              const { data } = ctx.getImageData(0, 0, s, s);
              let sum = 0;
              let n = 0;
              for (let i = 0; i < data.length; i += 4) {
                const a = data[i + 3];
                if (a < 32) continue; // ignora píxeles casi transparentes
                const lum =
                  0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
                sum += lum;
                n++;
              }
              if (n > 0) setLight(sum / n > 150);
            } catch {
              /* canvas tainted o error: dejamos fondo neutro */
            }
          }}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span
          className={`font-bold ${light ? "text-slate-100" : "text-slate-700"}`}
          style={{ fontSize: Math.max(10, size * 0.34) }}
        >
          {initials(name) || "?"}
        </span>
      )}
    </span>
  );
}
