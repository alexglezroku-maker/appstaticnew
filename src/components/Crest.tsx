"use client";

import { useState } from "react";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/** Logo de equipo / competición sobre una baldosa clara (los escudos oscuros se ven bien). */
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
  const pad = Math.max(3, Math.round(size * 0.12));
  return (
    <span
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-100/95 shadow-[0_6px_20px_-8px_rgba(34,211,238,0.35)] ${className}`}
      style={{ width: size, height: size, padding: pad, borderRadius: Math.round(size * 0.3) }}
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
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span
          className="font-bold text-slate-700"
          style={{ fontSize: Math.max(10, size * 0.34) }}
        >
          {initials(name) || "?"}
        </span>
      )}
    </span>
  );
}
