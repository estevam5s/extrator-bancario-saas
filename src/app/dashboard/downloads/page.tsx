"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth, authFetch } from "@/contexts/auth-context";

type Conv = { id: string; file_name: string; bank: string | null; status: string; tx_count: number; created_at: string };
const EXPORTS = [{ fmt: "csv", label: "CSV" }, { fmt: "xlsx", label: "Excel" }, { fmt: "ofx", label: "OFX" }, { fmt: "qif", label: "QIF" }];

export default function DownloadsPage() {
  const { sub, isAdmin } = useAuth();
  const [list, setList] = useState<Conv[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const allowed = isAdmin ? ["csv", "xlsx", "ofx", "qif"] : ((sub?.limits as { exports?: string[] })?.exports || ["csv"]);

  useEffect(() => {
    authFetch("/api/conversions").then((r) => r.json()).then((d) => {
      setList((d.conversions || []).filter((c: Conv) => c.status === "done")); setLoading(false);
    });
  }, []);

  async function download(id: string, fmt: string, fileName: string) {
    if (!allowed.includes(fmt)) { setMsg(`Exportação em ${fmt.toUpperCase()} está disponível em um plano superior.`); return; }
    setBusy(`${id}-${fmt}`); setMsg(null);
    try {
      const r = await authFetch(`/api/export?id=${id}&format=${fmt}`);
      if (!r.ok) { const d = await r.json(); setMsg(d.error || "Erro"); return; }
      const blob = await r.blob(); const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `${fileName.replace(/\.[^.]+$/, "")}.${fmt}`; a.click();
      URL.revokeObjectURL(url);
    } finally { setBusy(null); }
  }

  return (
    <div>
      <h1 className="font-display text-[28px] font-semibold tracking-[-0.6px] sm:text-[32px]">Downloads</h1>
      <p className="mt-1 text-[15px] text-[#5b5b63]">Baixe suas conversões em qualquer formato disponível no seu plano.</p>

      {msg && <p className="mt-5 rounded-xl border border-[#ec7e00]/30 bg-[#ec7e00]/10 px-4 py-3 text-sm text-[#ec7e00]">{msg} <Link href="/dashboard/assinatura" className="font-semibold underline">Fazer upgrade</Link></p>}

      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="grid place-items-center py-16"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#c2410c] border-t-transparent" /></div>
        ) : list.length === 0 ? (
          <div className="rounded-[22px] border border-[#e6dccf] bg-[#fffdf9] px-6 py-12 text-center">
            <p className="text-[14px] text-[#5b5b63]">Nenhuma conversão concluída ainda.</p>
            <Link href="/dashboard/nova-conversao" className="mt-4 inline-block rounded-full bg-[#c2410c] px-6 py-2.5 text-[14px] font-semibold text-white">Nova conversão</Link>
          </div>
        ) : list.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#e6dccf] bg-[#fffdf9] p-5">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium text-[#101010]">{c.file_name}</p>
              <p className="text-[13px] text-[#5b5b63]">{c.bank || "Extrato"} · {c.tx_count} transações · {new Date(c.created_at).toLocaleDateString("pt-BR")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {EXPORTS.map((e) => {
                const locked = !allowed.includes(e.fmt);
                return (
                  <button key={e.fmt} onClick={() => download(c.id, e.fmt, c.file_name)} disabled={busy === `${c.id}-${e.fmt}`}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold ${locked ? "border border-[#e6dccf] text-[#8a8073]" : "border border-[#101010] text-[#101010] hover:bg-[#f6eadb]"}`}>
                    {busy === `${c.id}-${e.fmt}` ? "…" : e.label}{locked ? " (plano acima)" : ""}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
