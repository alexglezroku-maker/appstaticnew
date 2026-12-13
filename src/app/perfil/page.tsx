"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Heart,
  LogOut,
  Share2,
  Smartphone,
} from "lucide-react";
import { useAuth, useInstall } from "@/components/Providers";

interface Donar {
  tarjeta: string;
  confirmacion: string;
  sugerida: number;
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1600);
        } catch {
          /* ignore */
        }
      }}
      className="rounded-xl bg-ink-700 p-2 text-cyan-300"
      aria-label="Copiar"
    >
      {ok ? <Check size={15} /> : <Copy size={15} />}
    </button>
  );
}

export default function Perfil() {
  const { user, resumen, logout, loading } = useAuth();
  const { canInstall, install, installed, isIOS } = useInstall();
  const [donar, setDonar] = useState<Donar | null>(null);

  useEffect(() => {
    fetch("/api/donar")
      .then((r) => r.json())
      .then(setDonar)
      .catch(() => undefined);
  }, []);

  async function compartir() {
    const data = {
      title: "MaxStats",
      text: "Prueba MaxStats: probabilidades de fútbol con IA, gratis.",
      url: window.location.origin,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {
        /* cancelado */
      }
    } else {
      await navigator.clipboard.writeText(`${data.text} ${data.url}`);
    }
  }

  if (loading) return <div className="skeleton h-40" />;

  const tot = resumen.aciertos + resumen.fallos;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">Perfil</h1>

      {user ? (
        <section className="card animate-fade-up p-5">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-cyan-300/20 to-indigo-400/20 text-xl font-bold text-cyan-300 ring-1 ring-cyan-300/20">
              {(user.username || "U")[0].toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold">{user.username ? `@${user.username}` : "Usuario"}</p>
              <p className="text-xs text-mute">
                {tot} resueltas · {resumen.pendientes} pendientes
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-ink-900/60 px-4 py-3">
            <div>
              <p className="label">Tu ID</p>
              <p className="mt-0.5 font-mono text-sm">{user.id}</p>
            </div>
            <CopyBtn text={String(user.id)} />
          </div>
          {user.id < 0 && (
            <p className="mt-3 text-[11px] leading-relaxed text-mute">
              Guarda este ID: lo necesitas para entrar desde otro dispositivo.
            </p>
          )}
        </section>
      ) : (
        <section className="card animate-fade-up p-5 text-center">
          <p className="text-sm text-mute">Entra para ver tus apuestas y tu historial.</p>
          <Link href="/entrar" className="btn btn-primary mt-4 w-full">
            Entrar
          </Link>
        </section>
      )}

      {/* Instalar */}
      {!installed && (canInstall || isIOS) && (
        <section className="card animate-fade-up p-5" style={{ animationDelay: "60ms" }}>
          <div className="flex items-center gap-3">
            <Smartphone size={22} strokeWidth={1.6} className="text-cyan-300" />
            <div className="flex-1">
              <p className="text-sm font-semibold">Instalar la app</p>
              <p className="text-xs text-mute">
                {isIOS ? "Pulsa Compartir y luego “Añadir a pantalla de inicio”." : "Añádela a tu pantalla de inicio."}
              </p>
            </div>
            {canInstall && (
              <button onClick={install} className="btn btn-primary px-4 py-2.5 text-xs">
                <Download size={14} /> Instalar
              </button>
            )}
          </div>
        </section>
      )}

      {/* Donar */}
      <section
        className="animate-fade-up rounded-3xl border border-indigo-300/20 bg-gradient-to-br from-indigo-500/10 to-cyan-400/10 p-5"
        style={{ animationDelay: "100ms" }}
      >
        <p className="label flex items-center gap-1.5 text-indigo-300">
          <Heart size={13} /> Apoya a MaxStats
        </p>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
          Max es <b>100% gratis</b>. Si te sirve, puedes donar desde{" "}
          <b className="text-cyan-300">{donar?.sugerida ?? 100} CUP</b>. Nunca es obligatorio.
        </p>
        {donar?.tarjeta && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between rounded-2xl border border-line bg-ink-900/70 px-4 py-3">
              <div>
                <p className="label">Tarjeta</p>
                <p className="mt-0.5 font-mono text-sm tracking-wider">{donar.tarjeta}</p>
              </div>
              <CopyBtn text={donar.tarjeta.replace(/\s/g, "")} />
            </div>
            {donar.confirmacion && (
              <div className="flex items-center justify-between rounded-2xl border border-line bg-ink-900/70 px-4 py-3">
                <div>
                  <p className="label">Confirmación</p>
                  <p className="mt-0.5 font-mono text-sm tracking-wider">{donar.confirmacion}</p>
                </div>
                <CopyBtn text={donar.confirmacion} />
              </div>
            )}
          </div>
        )}
      </section>

      <section className="card animate-fade-up divide-y divide-line/70 overflow-hidden" style={{ animationDelay: "140ms" }}>
        <button onClick={compartir} className="flex w-full items-center gap-3 px-5 py-4 text-left">
          <Share2 size={18} strokeWidth={1.7} className="text-cyan-300" />
          <span className="flex-1 text-sm font-semibold">Compartir MaxStats</span>
          <ChevronRight size={16} className="text-mute" />
        </button>
        <Link href="/terminos" className="flex items-center gap-3 px-5 py-4">
          <FileText size={18} strokeWidth={1.7} className="text-cyan-300" />
          <span className="flex-1 text-sm font-semibold">Términos y condiciones</span>
          <ChevronRight size={16} className="text-mute" />
        </Link>
        {user && (
          <button onClick={logout} className="flex w-full items-center gap-3 px-5 py-4 text-left">
            <LogOut size={18} strokeWidth={1.7} className="text-slate-400" />
            <span className="flex-1 text-sm font-semibold text-slate-300">Cerrar sesión</span>
          </button>
        )}
      </section>

      <p className="text-center text-[11px] text-mute/60">MaxStats · modelo Dixon-Coles + IA</p>
    </div>
  );
}
