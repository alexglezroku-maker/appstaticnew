"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorBox } from "@/components/ui";
import SearchInput from "@/components/SearchInput";
import { matches } from "@/lib/normalize";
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
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!sport || !liga || !season) return;
    setError(null);
    setPartidos(null);
    fetch(`/api/sports/${sport}/ligas/${liga}/partidos?season=${season}`, {
      cache: "no-store",
    })
      .then(async (r) => {
        const text = await r.text();
        let j: { partidos?: Fixture[]; error?: string } = {};
        try {
          j = text ? JSON.parse(text) : {};
        } catch {
          throw new Error(`Respuesta no JSON (status ${r.status})`);
        }
        if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
        setPartidos(j.partidos ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, [sport, liga, season]);

  const filtrados = useMemo(() => {
    if (!partidos) return null;
    if (!q.trim()) return partidos;
    return partidos.filter(
      (p) => matches(p.home.name, q) || matches(p.away.name, q),
    );
  }, [partidos, q]);

  const grupos: Record<string, Fixture[]> = {};
  filtrados?.forEach((p) => {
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

      <div className="mt-4">
        <SearchInput
          value={q}
          onChange={setQ}
          placeholder="Buscar equipo…"
        />
      </div>

      <div className="mt-4 space-y-6">
        {error && <ErrorBox message={error} onRetry={() => location.reload()} />}

        {!partidos &&
          !error &&
          [0, 1, 2].map((i) => <div key={i} className="skeleton h-24" />)}

        {filtrados && filtrados.length === 0 && !error && (
          <div className="card p-6 text-center text-sm text-mute">
            {q
              ? `Sin partidos para “${q}”.`
              : "No hay partidos próximos."}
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
