"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  CircleDot,
  Crosshair,
  History,
  Sparkles,
  Swords,
  Ticket,
  TrendingUp,
  X,
} from "lucide-react";
import Crest from "@/components/Crest";
import { Bar, ErrorBox, Ring, Spinner } from "@/components/ui";
import { useAuth } from "@/components/Providers";
import { emblemaUrl, getCompeticion } from "@/lib/competitions";
import { MERCADOS, probACuota } from "@/lib/markets";
import { getMercados } from "@/lib/markets-sports";
import { fechaLocal } from "@/lib/time";
import type { Analisis } from "@/lib/analysis";

const PASOS = [
  "Consultando el partido…",
  "Leyendo la forma de los equipos…",
  "Revisando enfrentamientos directos…",
  "Calculando Dixon-Coles…",
  "Max está redactando su análisis…",
];

export default function PartidoView({ id, liga }: { id: string; liga: string }) {
  const comp = getCompeticion(liga);
  const { user, refresh } = useAuth();
  const [a, setA] = useState<Analisis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paso, setPaso] = useState(0);
  const [sheet, setSheet] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    setA(null);
    setPaso(0);
    try {
      const r = await fetch(`/api/partido/${id}?liga=${liga}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "No pude analizar el partido");
      setA(j);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id, liga]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  useEffect(() => {
    if (a || error) return;
    const t = setInterval(
      () => setPaso((p) => Math.min(p + 1, PASOS.length - 1)),
      4500,
    );
    return () => clearInterval(t);
  }, [a, error]);

  const back = (
    <Link
      href={comp ? `/ligas/${comp.id}` : "/ligas"}
      className="mb-4 inline-flex items-center gap-1 text-sm text-mute"
    >
      <ChevronLeft size={16} aria-hidden /> {comp?.nombre ?? "Ligas"}
    </Link>
  );

  if (error)
    return (
      <div>
        {back}
        <ErrorBox message={error} onRetry={load} />
      </div>
    );

  if (!a)
    return (
      <div>
        {back}
        <div className="card animate-pop flex flex-col items-center gap-6 px-6 py-14 text-center">
          <Ring value={72} size={88} stroke={5}>
            <CircleDot
              size={26}
              className="animate-pulse text-cyan-300"
              strokeWidth={1.6}
            />
          </Ring>
          <div>
            <p className="text-base font-semibold">Analizando partido</p>
            <p key={paso} className="animate-fade-up mt-1.5 text-sm text-mute">
              {PASOS[paso]}
            </p>
          </div>
          <p className="max-w-[240px] text-[11px] leading-relaxed text-mute/70">
            La primera vez puede tardar unos segundos: la API gratuita limita las
            consultas.
          </p>
        </div>
      </div>
    );

  // Modo basic (otros deportes)
  if ((a as unknown as { mode?: string }).mode === "basic") {
    const basic = a as unknown as {
      mode: string;
      info: {
        matchId: number;
        home: string;
        away: string;
        homeCrest: string | null;
        awayCrest: string | null;
        utcDate: string;
        ligaNombre: string;
      };
      status: { short: string; long: string };
      odds: import("@/lib/odds").OddsFixture | null;
      prediction: import("@/lib/predictions").Prediction | null;
      prob: import("@/lib/model").Probs | null;
      homeStats: import("@/lib/model").TeamStats | null;
      awayStats: import("@/lib/model").TeamStats | null;
      h2h: import("@/lib/model").H2H | null;
      sportId: string;
    };
    const { info, odds, prediction, prob } = basic;

    const odds1x2 = odds
      ? (() => {
          const out: {
            home: number | null;
            draw: number | null;
            away: number | null;
          } = { home: null, draw: null, away: null };
          for (const b of odds.bookmakers) {
            const bet = b.bets.find((x) => x.name === "Match Winner");
            if (!bet) continue;
            for (const v of bet.values) {
              const n = Number(v.odd);
              if (!Number.isFinite(n)) continue;
              const val = v.value.toLowerCase();
              if (val === "home") out.home = n;
              if (val === "draw") out.draw = n;
              if (val === "away") out.away = n;
            }
            if (out.home || out.draw || out.away) break;
          }
          return out;
        })()
      : null;

    return (
      <div className="space-y-4 pb-24">
        {back}
        <section className="card p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
              <Crest src={info.homeCrest} name={info.home} size={64} />
              <p className="text-[13px] font-semibold leading-tight">{info.home}</p>
            </div>
            <div className="flex flex-col items-center pt-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-800 text-mute ring-1 ring-line">
                <Swords size={16} strokeWidth={1.8} aria-hidden />
              </span>
            </div>
            <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
              <Crest src={info.awayCrest} name={info.away} size={64} />
              <p className="text-[13px] font-semibold leading-tight">{info.away}</p>
            </div>
          </div>
          <div className="mt-4 text-center text-xs text-mute">
            {info.ligaNombre} · {fechaLocal(info.utcDate)}
          </div>
        </section>

        {odds1x2 && (odds1x2.home || odds1x2.draw || odds1x2.away) && (
          <section className="card p-5">
            <p className="label mb-4">Cuotas de casas (1X2)</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                ["Local", odds1x2.home],
                ["Empate", odds1x2.draw],
                ["Visitante", odds1x2.away],
              ].map(([l, v]) => (
                <div
                  key={l as string}
                  className="rounded-2xl border border-line bg-ink-900/60 p-3"
                >
                  <p className="text-[10px] uppercase tracking-widest text-mute">
                    {l}
                  </p>
                  <p className="mt-1 text-lg font-bold text-cyan-300 tnum">
                    {v ? `@${(v as number).toFixed(2)}` : "—"}
                  </p>
                  {v && (
                    <p className="mt-0.5 text-[10px] text-mute tnum">
                      {(100 / (v as number)).toFixed(0)}% implícito
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {prediction && (
          <section className="card p-5">
            <p className="label mb-3">Predicción IA (API-Sports)</p>
            <p className="text-sm text-slate-200">
              <b className="text-cyan-300">
                {prediction.winner.name ?? "Sin favorito claro"}
              </b>
              {prediction.advice ? ` · ${prediction.advice}` : ""}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-ink-900/60 p-2">
                <p className="text-mute">Local</p>
                <p className="font-bold tnum">{prediction.percent.home}</p>
              </div>
              <div className="rounded-xl bg-ink-900/60 p-2">
                <p className="text-mute">Empate</p>
                <p className="font-bold tnum">{prediction.percent.draw}</p>
              </div>
              <div className="rounded-xl bg-ink-900/60 p-2">
                <p className="text-mute">Visitante</p>
                <p className="font-bold tnum">{prediction.percent.away}</p>
              </div>
            </div>
          </section>
        )}

        {prob && (
          <>
            <section className="card p-5">
              <p className="label mb-4">Probabilidades del modelo</p>
              <div className="space-y-3.5">
                {[
                  { l: "Local", v: prob["1"], c: "#22d3ee" },
                  { l: "Empate", v: prob.X, c: "#818cf8" },
                  { l: "Visitante", v: prob["2"], c: "#64748b" },
                ].map((r, i) => (
                  <div key={r.l}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-slate-300">{r.l}</span>
                      <span className="font-bold tnum" style={{ color: r.c }}>
                        {r.v.toFixed(1)}%
                      </span>
                    </div>
                    <Bar value={r.v} color={r.c} delay={i * 120} marker={50} />
                  </div>
                ))}
              </div>
            </section>

            <section className="card p-5">
              <p className="label mb-4">
                {basic.sportId === "basketball"
                  ? "Puntos esperados"
                  : "Marcador esperado"}
              </p>
              <div className="grid grid-cols-3 text-center">
                <div>
                  <p className="text-2xl font-bold text-cyan-300 tnum">
                    {prob.xg_local.toFixed(1)}
                  </p>
                  <p className="mt-1 text-[11px] text-mute">Local</p>
                </div>
                <div>
                  <p className="text-2xl font-bold tnum">
                    {prob.xg_total.toFixed(1)}
                  </p>
                  <p className="mt-1 text-[11px] text-mute">Total</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-indigo-300 tnum">
                    {prob.xg_visitante.toFixed(1)}
                  </p>
                  <p className="mt-1 text-[11px] text-mute">Visitante</p>
                </div>
              </div>
            </section>
          </>
        )}

        {basic.homeStats && basic.awayStats && (
          <section className="card p-5 space-y-3">
            <p className="label">Contexto (API-Sports)</p>
            {[
              { n: info.home, s: basic.homeStats },
              { n: info.away, s: basic.awayStats },
            ].map(({ n, s }) => (
              <div key={n} className="flex items-center justify-between text-xs">
                <span className="truncate font-semibold">{n}</span>
                <span className="text-mute tnum">
                  Forma {(s.factor_forma * 100).toFixed(0)}%
                  {s.posicion ? ` · Pos ${s.posicion}` : ""}
                  {s.ritmo ? ` · Ritmo ${s.ritmo}` : ""}
                  {s.era ? ` · ERA ${s.era}` : ""}
                </span>
              </div>
            ))}
            {basic.h2h && (
              <div className="rounded-2xl border border-line bg-ink-900/60 p-3 text-xs text-slate-300">
                H2H: <b className="text-cyan-300">{basic.h2h.wins_a}V</b> ·{" "}
                <b>{basic.h2h.draws}E</b> ·{" "}
                <b className="text-indigo-300">{basic.h2h.wins_b}V</b>
                <span className="text-mute"> ({basic.h2h.partidos} duelos)</span>
              </div>
            )}
          </section>
        )}

        {prob && (
          <div className="safe-b fixed inset-x-0 bottom-[84px] z-30 mx-auto w-full max-w-xl px-5">
            <button
              onClick={() => setSheet(true)}
              className="btn btn-primary w-full py-4 text-[15px]"
            >
              <Ticket size={18} aria-hidden /> Registrar apuesta
            </button>
          </div>
        )}

        {sheet && prob && (
          <BetSheetBasic
            info={info}
            sportId={basic.sportId}
            prob={prob}
            logged={!!user}
            onClose={() => setSheet(false)}
            onDone={() => refresh()}
          />
        )}
      </div>
    );
  }

  const { info, prob, homeStats: sl, awayStats: sv, h2h, ia } = a;
  const maxp = Math.max(prob["1"], prob.X, prob["2"]);
  const pred =
    maxp === prob["1"] ? info.home : maxp === prob["2"] ? info.away : "Empate";
  const conf =
    maxp > 50
      ? { t: "Alta", c: "text-cyan-300" }
      : maxp > 40
        ? { t: "Media", c: "text-indigo-300" }
        : { t: "Baja", c: "text-slate-400" };
  const fecha = fechaLocal(info.utcDate);
  const yaEmpezado = new Date(info.utcDate).getTime() <= Date.now();

  return (
    <div className="space-y-4 pb-24">
      {back}

      <section className="card animate-fade-up p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
            <Crest src={info.homeCrest} name={info.home} size={64} />
            <p className="text-[13px] font-semibold leading-tight">{info.home}</p>
          </div>
          <div className="flex flex-col items-center pt-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-800 text-mute ring-1 ring-line">
              <Swords size={16} strokeWidth={1.8} aria-hidden />
            </span>
          </div>
          <div className="flex w-[40%] flex-col items-center gap-2.5 text-center">
            <Crest src={info.awayCrest} name={info.away} size={64} />
            <p className="text-[13px] font-semibold leading-tight">{info.away}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 text-xs capitalize text-mute">
          {comp && (
            <Crest src={emblemaUrl(comp.code)} name={comp.nombre} size={20} />
          )}
          <span>
            {info.ligaNombre} · {fecha}
          </span>
        </div>
      </section>

      <section
        className="animate-fade-up relative overflow-hidden rounded-3xl border border-cyan-300/25 bg-gradient-to-br from-cyan-400/10 via-ink-900/40 to-indigo-500/10 p-5 shadow-[0_20px_60px_-30px_rgba(34,211,238,0.5)]"
        style={{ animationDelay: "60ms" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-400/10 blur-2xl"
        />
        <div className="relative flex items-center gap-5">
          <Ring value={maxp} size={104} stroke={9}>
            <span className="text-2xl font-bold tnum">{maxp.toFixed(0)}%</span>
          </Ring>
          <div className="min-w-0">
            <p className="label text-cyan-300">Predicción</p>
            <p className="mt-1 truncate text-xl font-bold">{pred}</p>
            <p className="mt-0.5 text-xs text-mute">
              Confianza <span className={`font-bold ${conf.c}`}>{conf.t}</span>
            </p>
          </div>
        </div>
      </section>

      <section className="card animate-fade-up p-5" style={{ animationDelay: "120ms" }}>
        <p className="label mb-4">Probabilidades 1X2</p>
        <div className="space-y-3.5">
          {[
            { l: "Local", v: prob["1"], c: "#22d3ee" },
            { l: "Empate", v: prob.X, c: "#818cf8" },
            { l: "Visitante", v: prob["2"], c: "#64748b" },
          ].map((r, i) => (
            <div key={r.l}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-slate-300">{r.l}</span>
                <span className="font-bold tnum" style={{ color: r.c }}>
                  {r.v.toFixed(1)}%
                </span>
              </div>
              <Bar value={r.v} color={r.c} delay={i * 120} marker={50} />
            </div>
          ))}
        </div>
      </section>

      {ia && (
        <section
          className="animate-fade-up relative overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-400/10 to-indigo-500/10 p-5"
          style={{ animationDelay: "180ms" }}
        >
          <p className="label flex items-center gap-1.5 text-cyan-300">
            <Sparkles size={13} aria-hidden /> Análisis de Max
          </p>
          <p className="mt-3 max-w-prose text-[14.5px] leading-relaxed text-slate-200">
            {ia}
          </p>
        </section>
      )}

      <section className="card animate-fade-up p-5" style={{ animationDelay: "220ms" }}>
        <p className="label mb-4 flex items-center gap-1.5">
          <Crosshair size={13} aria-hidden /> Goles esperados (xG)
        </p>
        <div className="grid grid-cols-3 text-center">
          <div>
            <p className="text-2xl font-bold text-cyan-300 tnum">
              {prob.xg_local.toFixed(2)}
            </p>
            <p className="mt-1 text-[11px] text-mute">Local</p>
          </div>
          <div>
            <p className="text-2xl font-bold tnum">{prob.xg_total.toFixed(2)}</p>
            <p className="mt-1 text-[11px] text-mute">Total</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-indigo-300 tnum">
              {prob.xg_visitante.toFixed(2)}
            </p>
            <p className="mt-1 text-[11px] text-mute">Visitante</p>
          </div>
        </div>
      </section>

      <section className="card animate-fade-up p-5" style={{ animationDelay: "260ms" }}>
        <p className="label mb-4 flex items-center gap-1.5">
          <TrendingUp size={13} aria-hidden /> Mercados clave
        </p>
        <div className="space-y-3.5">
          {[
            ["Over 1.5", prob.over_15],
            ["Over 2.5", prob.over_25],
            ["Over 3.5", prob.over_35],
            ["Ambos marcan", prob.ambos_marcan],
          ].map(([l, v], i) => (
            <div key={l as string}>
              <div className="mb-1.5 flex justify-between text
