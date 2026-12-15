"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorBox } from "@/components/ui";

interface Pais {
  name: string;
  code: string | null;
  flag: string | null;
}

export default function Paises() {
  const { sport } = useParams<{ sport: string }>();
  const [paises, setPaises] = useState<Pais[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setPaises(null);
    fetch(`/api/sports/${sport}/paises`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "No se pudieron cargar los países");
        setPaises(j.paises ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, [sport]);

  return (
    <div>
      <Link
        href="/deportes"
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> Deportes
      </Link>
      <h1 className="text-2xl font-bold tracking-tight capitalize">{sport}</h1>
      <p className="mt-1 text-sm text-mute">Elige un país.</p>

      <div className="mt-6 space-y-2.5">
        {error && <ErrorBox message={error} onRetry={() => location.reload()} />}

        {!paises &&
          !error &&
          [0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-14" />)}

        {paises?.map((p, i) => (
          <Link
            key={p.name}
            href={`/deportes/${sport}/${encodeURIComponent(p.name)}`}
            className="card card-hover animate-fade-up flex items-center gap-3 p-4"
            style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
          >
            {p.flag && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.flag} alt="" width={24} height={16} className="rounded" />
            )}
            <span className="flex-1 text-sm font-semibold">{p.name}</span>
            <ChevronRight size={16} className="text-mute" aria-hidden />
          </Link>
        ))}

        {paises && paises.length === 0 && !error && (
          <div className="card p-6 text-center text-sm text-mute">
            Sin países disponibles para este deporte.
          </div>
        )}
      </div>
    </div>
  );
}
