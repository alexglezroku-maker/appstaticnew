"use client";

import { useEffect, useState, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

/** Anillo de progreso animado. */
export function Ring({
  value,
  size = 96,
  stroke = 8,
  children,
  from = "#22d3ee",
  to = "#818cf8",
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  from?: string;
  to?: string;
}) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(Math.max(0, Math.min(100, value))), 80);
    return () => clearTimeout(t);
  }, [value]);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const id = `ring-${from.slice(1)}-${to.slice(1)}`;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#16213f" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * v) / 100}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.2,0.8,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Barra horizontal animada. */
export function Bar({
  value,
  color = "#22d3ee",
  height = 8,
  delay = 0,
}: {
  value: number;
  color?: string;
  height?: number;
  delay?: number;
}) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(Math.max(0, Math.min(100, value))), 60 + delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return (
    <div className="w-full overflow-hidden rounded-full bg-ink-700" style={{ height }}>
      <div
        className="h-full rounded-full"
        style={{
          width: `${w}%`,
          background: color,
          transition: "width 0.9s cubic-bezier(0.2,0.8,0.2,1)",
        }}
      />
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card animate-pop flex flex-col items-center gap-3 p-6 text-center">
      <TriangleAlert className="text-amber-300" size={28} strokeWidth={1.7} />
      <p className="text-sm text-mute">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-ghost text-sm">
          Reintentar
        </button>
      )}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="label">{children}</h2>
      {right}
    </div>
  );
}

export const hora = (iso: string) =>
  new Date(iso).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });

export const diaLargo = (iso: string) => {
  const d = new Date(iso);
  const hoy = new Date();
  const man = new Date(Date.now() + 86400000);
  if (d.toDateString() === hoy.toDateString()) return "Hoy";
  if (d.toDateString() === man.toDateString()) return "Mañana";
  return d.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "short" });
};
