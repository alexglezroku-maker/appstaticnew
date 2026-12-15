"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";

interface SportItem {
  id: string;
  nombre: string;
  emoji: string;
}

export default function Deportes() {
  const [sports, setSports] = useState<SportItem[] | null>(null);

  useEffect(() => {
    fetch("/api/sports")
      .then((r) => r.json())
      .then((j) => setSports(j.sports ?? []))
      .catch(() => setSports([]));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Deportes</h1>
      <p className="mt-1 text-sm text-mute">Elige un deporte para explorar.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {!sports &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}

        {sports?.map((s, i) => (
          <Link
            key={s.id}
            href={`/deportes/${s.id}`}
            className="card card-hover animate-fade-up group relative flex flex-col gap-3 p-4"
            style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
          >
            <span className="text-3xl" aria-hidden>
              {s.emoji}
            </span>
            <div>
              <p className="text-[15px] font-semibold leading-tight">{s.nombre}</p>
            </div>
            <ChevronRight
              size={16}
              className="absolute right-4 top-4 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300"
              aria-hidden
            />
          </Link>
        ))}

        {sports && sports.length === 0 && (
          <div className="card col-span-2 p-6 text-center text-sm text-mute">
            No hay deportes configurados. Añade una key de API-Sports en el servidor.
          </div>
        )}
      </div>
    </div>
  );
}
