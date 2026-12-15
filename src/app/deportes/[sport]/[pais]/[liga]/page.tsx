"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { diaLargo, hora } from "@/lib/time";

interface FixtureTeam {
  id: number;
  name: string;
  logo: string | null;
}
interface Fixture {
  id: number;
  date: string;
  status: { short: string; long: string };
  home: FixtureTeam;
  away: FixtureTeam;
}

export default function Partidos() {
  const { sport, pais, liga } = useParams<{
    sport: string;
    pais: string;
    liga: string;
  }>();
  const sp = useSearchParams();
  const season = sp.get("season") ?? "";
  const [partidos, setPartidos] = useState<Fixture[] | null>(null);

  useEffect(() => {
    if (!season) return;
    fetch(`/api/sports/${sport}/ligas/${liga}/partidos?season=${season}`)
      .then((r) => r.json())
      .then((j) => setPartidos(j.partidos ?? []))
      .catch(() => setPartidos([]));
  }, [sport, liga, season]);

  const grupos: Record<string, Fixture[]> = {};
  partidos?.forEach((p) => {
    (grupos[diaLargo(p.date)] ??= []).push(p);
  });

  return (
    <div>
      <Link
        href={`/deportes/${sport}/${encodeURIComponent(pais)}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft size={16} aria-hidden /> Competiciones
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">Próximos partidos</h1>
      <p className="mt-1 text-sm text-mute capitalize">
        {decodeURIComponent(pais)} · Temporada {season}
      </p>

      <div className="mt-6 space-y-6">
        {!partidos &&
          [0, 1, 2].map((i) => <div key={i} className="skeleton h-24" />)}

        {partidos && partidos.length === 0 && (
          <div className="card p-6 text-center text-sm text-mute">
            No hay partidos próximos.
          </div>
        )}

        {Object.entries(grupos).map(([dia, ps]) => (
          <section key={dia}>
            <h2 className="label mb-3 capitalize">{dia}</h2>
            <div className="space-y-2.5">
              {ps.map((p) => (
                <Link
                  key={p.id}
                  href={`/partido/${p.id}?sport=${sport}&liga=${liga}`}
                  className="card card-hover flex items-center gap-3 p-3.5"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                    <div className="flex items-center gap-3">
                      {p.home.logo && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.home.logo} alt="" width={28} height={28} />
                      )}
                      <span className="truncate text-sm font-semibold">
                        {p.home.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {p.away.logo && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.away.logo} alt="" width={28} height={28} />
                      )}
                      <span className="truncate text-sm font-semibold">
                        {p.away.name}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-cyan-300 tnum">
                      {hora(p.date)}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-mute">
                      local
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-mute" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
