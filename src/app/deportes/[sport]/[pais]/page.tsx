"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorBox } from "@/components/ui";
import SearchInput from "@/components/SearchInput";
import { matches } from "@/lib/normalize";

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
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!sport || !pais) return;
    setError(null);
    setComps(null);
    fetch(
      `/api/sports/${sport}/paises/${encodeURIComponent(pais)}/ligas`,
      { cache: "no-store" },
    )
      .then(async (r) => {
        const text = await r.text();
        let j: { competiciones?: Competicion[]; error?: string } = {};
        try {
          j = text ? JSON.parse(text) : {};
        } catch {
          throw new Error(`Respuesta no JSON (status ${r.status})`);
        }
        if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
        setComps(j.competiciones ?? []);
      })
      .catch((e) => setError((e as Error).message));
  }, [sport, pais]);

  const filtradas = useMemo(() => {
    if (!comps) return null;
    return comps.filter((c) => matches(c.name, q));
  }, [comps, q]);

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

      <div className="mt-4">
        <SearchInput
          value={q}
          onChange={setQ}
          placeholder="Buscar competición…"
        />
      </div>

      <div className="mt-4 space-y-2.5">
        {error && <ErrorBox message={error} onRetry={() => location.reload()} />}

        {!comps &&
          !error &&
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-20" />)}

        {filtradas?.map((c, i) => {
          const season = c.seasons?.length ? Math.max(...c.seasons) : null;
          return (
            <Link
              key={c.id}
              href={
                season
                  ? `/deportes/${sport}/${encodeURIComponent(pais)}/${c.id}?season=${season}`
                  : "#"
              }
              className="card card-hover animate-fade-up flex items-center gap-3 p-4"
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
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold leading-tight">
                  {c.name}
                </p>
                <p className="mt-0.5 text-[11px] text-mute">{c.type}</p>
              </div>
              <ChevronRight size={16} className="text-mute" aria-hidden />
            </Link>
          );
        })}

        {filtradas && filtradas.length === 0 && !error && (
          <div className="card p-6 text-center text-sm text-mute">
            {q
              ? `Sin resultados para “${q}”.`
              : "Sin competiciones disponibles."}
          </div>
        )}
      </div>
    </div>
  );
}
