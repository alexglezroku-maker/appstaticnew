"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Competicion {
  id: number;
  name: string;
  type: string;
  logo: string | null;
  seasons: number[];
}

export default function Competiciones() {
  const { sport, pais } = useParams<{ sport: string; pais: string }>();
  const [comps, setComps] = useState<Competicion[] | null>(null);

  useEffect(() => {
    fetch(
      `/api/sports/${sport}/paises/${encodeURIComponent(pais)}/ligas`,
    )
      .then((r) => r.json())
      .then((j) => setComps(j.competiciones ?? []))
      .catch(() => setComps([]));
  }, [sport, pais]);

  return (
    <div>
      <Link
        href={`/deportes/${sport}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> {decodeURIComponent(pais)}
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">Competiciones</h1>
      <p className="mt-1 text-sm text-mute capitalize">
        {decodeURIComponent(pais)} · {sport}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {!comps &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}

        {comps?.map((c, i) => {
          const season = c.seasons?.length ? Math.max(...c.seasons) : null;
          return (
            <Link
              key={c.id}
              href={
                season
                  ? `/deportes/${sport}/${encodeURIComponent(pais)}/${c.id}?season=${season}`
                  : "#"
              }
              className="card card-hover animate-fade-up flex flex-col gap-3 p-4"
              style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
            >
              {c.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={c.logo}
                  alt=""
                  width={40}
                  height={40}
                  className="object-contain"
                />
              ) : (
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-700 text-sm font-bold">
                  {c.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <div>
                <p className="text-[14px] font-semibold leading-tight">{c.name}</p>
                <p className="mt-0.5 text-[11px] text-mute">{c.type}</p>
              </div>
            </Link>
          );
        })}

        {comps && comps.length === 0 && (
          <div className="card col-span-2 p-6 text-center text-sm text-mute">
            Sin competiciones disponibles.
          </div>
        )}
      </div>
    </div>
  );
}
