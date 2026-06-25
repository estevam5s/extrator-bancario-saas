"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth, authFetch } from "@/contexts/auth-context";

type Tx = { id: string; tx_date: string | null; description: string; amount: number; kind: string; balance: number | null; category: string | null };
type Conv = { id: string; file_name: string; bank: string | null; status: string; tx_count: number; total_credit: number; total_debit: number; period_start: string | null; period_end: string | null; pages: number };

const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const EXPORTS: { fmt: string; label: string }[] = [
  { fmt: "csv", label: "CSV" }, { fmt: "xlsx", label: "Excel" }, { fmt: "ofx", label: "OFX" }, { fmt: "qif", label: "QIF" },
];

function ResultadoInner() {
  const params = useSearchParams();
  const id = params.get("id");
  const { sub, isAdmin } = useAuth();
  const [conv, setConv] = useState<Conv | null>(null);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const allowedExports = (isAdmin ? ["csv", "xlsx", "ofx", "qif"] : ((sub?.limits as { exports?: string[] })?.exports || ["csv"]));

  useEffect(() => {
    if (!id) return;
    authFetch(`/api/conversions?id=${id}`).then((r) => r.json()).then((d) => {
      setConv(d.conversion || null); setTxs(d.transactions || []); setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  async function download(fmt: string) {
    if (!id) return;
    if (!allowedExports.includes(fmt)) { setMsg(`Exportação em ${fmt.toUpperCase()} está disponível em um plano superior.`); return; }
    setDownloading(fmt); setMsg(null);
    try {
      const r = await authFetch(`/api/export?id=${id}&format=${fmt}`);
      if (!r.ok) { const d = await r.json(); setMsg(d.error || "Erro ao exportar."); return; }
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${(conv?.file_name || "extrato").replace(/\.[^.]+$/, "")}.${fmt}`; a.click();
      URL.revokeObjectURL(url);
    } finally { setDownloading(null); }
  }

  if (loading) return <div className="grid place-items-center py-20"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#494fdf] border-t-transparent" /></div>;
  if (!conv) return <p className="text-[15px] text-[#505a63]">Conversão não encontrada. <Link href="/dashboard/historico" className="font-medium text-[#494fdf]">Voltar ao histórico</Link></p>;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/dashboard/historico" className="text-[13px] font-medium text-[#494fdf]">← Histórico</Link>
          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.32px]">{conv.file_name}</h1>
          <p className="mt-1 text-[15px] text-[#505a63]">
            {conv.bank || "Extrato"} · {conv.tx_count} transações · {conv.pages} página(s)
            {conv.period_start && ` · ${conv.period_start} a ${conv.period_end}`}
          </p>
        </div>
      </div>

      {msg && <p className="mt-5 rounded-xl border border-[#ec7e00]/30 bg-[#ec7e00]/10 px-4 py-3 text-sm text-[#ec7e00]">{msg} <Link href="/dashboard/assinatura" className="font-semibold underline">Fazer upgrade</Link></p>}

      {/* Totais + export */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-[20px] border border-[#e2e2e7] bg-white p-6">
          <p className="text-[13px] text-[#505a63]">Entradas (crédito)</p>
          <p className="mt-2 text-[24px] font-medium text-[#00a87e]">{brl(conv.total_credit)}</p>
        </div>
        <div className="rounded-[20px] border border-[#e2e2e7] bg-white p-6">
          <p className="text-[13px] text-[#505a63]">Saídas (débito)</p>
          <p className="mt-2 text-[24px] font-medium text-[#e23b4a]">{brl(conv.total_debit)}</p>
        </div>
        <div className="rounded-[20px] border border-[#e2e2e7] bg-white p-6">
          <p className="text-[13px] text-[#505a63]">Saldo do período</p>
          <p className="mt-2 text-[24px] font-medium text-[#191c1f]">{brl(conv.total_credit - conv.total_debit)}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[20px] bg-black p-5 text-white">
        <span className="mr-2 text-[14px] font-medium">Exportar:</span>
        {EXPORTS.map((e) => {
          const locked = !allowedExports.includes(e.fmt);
          return (
            <button key={e.fmt} onClick={() => download(e.fmt)} disabled={downloading === e.fmt}
              className={`rounded-full px-5 py-2.5 text-[14px] font-semibold transition ${locked ? "border border-white/20 text-white/50" : "bg-white text-black hover:bg-white/90"}`}>
              {downloading === e.fmt ? "Gerando…" : e.label}{locked ? " 🔒" : ""}
            </button>
          );
        })}
      </div>

      {/* Tabela */}
      <div className="mt-6 overflow-hidden rounded-[20px] border border-[#e2e2e7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead className="bg-[#f4f4f4] text-left text-[12px] uppercase tracking-wide text-[#505a63]">
              <tr>
                <th className="px-5 py-3 font-medium">Data</th>
                <th className="px-5 py-3 font-medium">Descrição</th>
                <th className="px-5 py-3 text-right font-medium">Valor</th>
                <th className="px-5 py-3 text-right font-medium">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e2e7]">
              {txs.map((t) => (
                <tr key={t.id} className="hover:bg-[#f4f4f4]">
                  <td className="whitespace-nowrap px-5 py-3 text-[#505a63]">{t.tx_date || "—"}</td>
                  <td className="px-5 py-3 text-[#191c1f]">{t.description}</td>
                  <td className={`whitespace-nowrap px-5 py-3 text-right font-medium ${t.amount < 0 ? "text-[#e23b4a]" : "text-[#00a87e]"}`}>{brl(t.amount)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-[#505a63]">{t.balance != null ? brl(t.balance) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ResultadoPage() {
  return (
    <Suspense fallback={<div className="grid place-items-center py-20"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#494fdf] border-t-transparent" /></div>}>
      <ResultadoInner />
    </Suspense>
  );
}
