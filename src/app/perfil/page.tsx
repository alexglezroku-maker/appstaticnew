"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Heart,
  LogOut,
  Share2,
  Smartphone,
} from "lucide-react";
import { useAuth, useInstall } from "@/components/Providers";
import { useToast } from "@/components/ui";

interface Donar {
  tarjeta: string;
  confirmacion: string;
  sugerida: number;
}

function CopyBtn({ text, onCopied }: { text: string; onCopied?: () => void }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          onCopied?.();
          setTimeout(() => setOk(false), 1600);
        } catch {
          /* clipboard no disponible */
        }
      }}
      className="rounded-xl bg-ink-700 p-2 text-cyan-300"
      aria-label="Copiar"
    >
      {ok ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
    </button>
  );
}

export default function Perfil() {
  const { user, resumen, logout, loading } = useAuth();
  const { canInstall, install, installed, isIOS } = useInstall();
  const { push, ToastHost } = useToast();
  const [donar, setDonar] = useState<Donar | null>(null);
  const [showId, setShowId] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/donar", { signal: ctrl.signal })
      .then((r) => r.json())
     
