"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Download, Lock, Search, Trash2, WandSparkles, ChartColumn } from "lucide-react";
import { useAuth, authFetch } from "@/contexts/auth-context";
import { CATEGORIES } from "@/lib/categorize";
import { Card, Carregando, StatusBadge, Vazio, botao, brl, campo, dataBr } from "@/components/ui/painel";
import { baixar, invalidar } from "@/hooks/use-painel";

type Tx = { id: string; tx_date: string | null; description: string; amount: number; kind: string; balance: number | null; category: string | null };
type Conv = { id: string; file_name: string; bank: string | null; status: string; error: string | null; tx_count: number; total_credit: number; total_debit: number; period_start: string | null; period_end: string | null; pages: number; source: string | null; created_at: string };
const EXPORTS = [["xlsx", "Excel"], ["csv", "CSV"], ["ofx", "OFX"], ["qif", "QIF"]] as const;

function ResultadoInner() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { sub, isAdmin } = useAuth();
  const [conv, setConv] = useState<Conv | null>(null);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState<"todos" | "credit" | "debit">("todos");
  const [cat, setCat] = useState("todas");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [salvo, setSalvo] = useState<string | null>(null);
  const [apagar, setApagar] = useState(false);

  const permitidos: string[] = isAdmin ? ["csv", "xlsx", "ofx", "qif"] : ((sub?.limits as { exports?: string[] })?.exports || ["csv"]);

  const carregar = () => {
    if (!id) return;
    authFetch(`/api/conversions?id=${id}`).then((r) => r.json()).then((d) => { setConv(d.conversion || null); setTxs(d.transactions || []); }).finally(() => setCarregando(false));
  };
  useEffect(carregar, [id]);

  const categorias = useMemo(() => {
    const m = new Map<string, { n: number; total: number }>();
    for (const t of txs) { const c = t.category || "Sem categoria"; const v = m.get(c) || { n: 0, total: 0 }; v.n++; v.total += t.amount; m.set(c, v); }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n);
  }, [txs]);

  const filtradas = txs.filter((t) => {
    if (tipo === "credit" && t.amount < 0) return false;
    if (tipo === "debit" && t.amount >= 0) return false;
    if (cat !== "todas" && (t.category || "Sem categoria") !== cat) return false;
    return !q || t.description.toLowerCase().includes(q.toLowerCase());
  });
  const somaFiltro = filtradas.reduce((s, t) => s + t.amount, 0);
  const filtrando = tipo !== "todos" || cat !== "todas" || !!q;

  async function exportar(fmt: string) {
    if (!id) return;
    if (!permitidos.includes(fmt)) { setMsg(`Exportar em ${fmt.toUpperCase()} faz parte de um plano acima do seu.`); return; }
    setOcupado(fmt); setMsg(null);
    const p = new URLSearchParams({ id, format: fmt });
    if (filtrando) { if (tipo !== "todos") p.set("kind", tipo); if (cat !== "todas" && cat !== "Sem categoria") p.set("category", cat); if (q) p.set("q", q); }
    const erro = await baixar(`/api/export?${p}`, `${conv?.file_name || "extrato"}.${fmt}`);
    setOcupado(null); if (erro) setMsg(erro);
  }
  async function mudarCategoria(t: Tx, categoria: string) {
    setTxs((l) => l.map((x) => (x.id === t.id ? { ...x, category: categoria } : x)));
    const r = await authFetch("/api/transactions", { method: "PATCH", body: JSON.stringify({ id: t.id, category: categoria }) });
    if (r.ok) { setSalvo(t.id); setTimeout(() => setSalvo((s) => (s === t.id ? null : s)), 1500); invalidar("/api/analytics"); }
    else setMsg("Não foi possível salvar a categoria.");
  }
  async function recategorizar() {
    setOcupado("cat"); setMsg(null);
    const r = await authFetch("/api/transactions", { method: "POST", body: JSON.stringify({ conversion_id: id }) });
    const d = await r.json().catch(() => ({}));
    setOcupado(null); setMsg(r.ok ? `${d.updated} lançamento(s) mudaram de categoria pelas regras atuais.` : d.error || "Falhou.");
    carregar(); invalidar("/api/analytics");
  }
  async function excluir() {
    await authFetch(`/api/conversions?id=${id}`, { method: "DELETE" });
    invalidar("/api/"); router.push("/dashboard/historico");
  }

  if (carregando) return <Carregando />;
  if (!conv) return <Card><Vazio titulo="Conversão não encontrada" texto="Ela pode ter sido excluída." acao={<Link href="/dashboard/historico" className={botao.tinta}>Voltar ao histórico</Link>} /></Card>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/historico" className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#c2410c]"><ArrowLeft className="size-4" /> Histórico</Link>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="break-words font-display text-[26px] font-semibold leading-tight tracking-[-0.5px] sm:text-[30px]">{conv.file_name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-[#5b5b63]">
              <StatusBadge status={conv.status} /> {conv.bank || "Banco não identificado"} · {conv.tx_count} lançamentos · {conv.pages} pág.
              {conv.period_start && <> · {dataBr(conv.period_start)} a {dataBr(conv.period_end)}</>}
              {conv.source?.startsWith("ai:") && <> · lido com IA</>}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/dashboard/analise`} className={botao.contorno}><ChartColumn className="size-4" /> Análise</Link>
            {apagar ? (
              <><button className="h-10 rounded-full bg-[#c8283a] px-4 text-[14px] font-semibold text-white" onClick={excluir}>Excluir mesmo</button><button className={botao.fantasma} onClick={() => setApagar(false)}>Cancelar</button></>
            ) : <button className={botao.fantasma} onClick={() => setApagar(true)} aria-label="Excluir conversão"><Trash2 className="size-4" /> Excluir</button>}
          </div>
        </div>
      </div>

      {conv.status === "error" && <p className="rounded-xl border border-[#c8283a]/30 bg-[#c8283a]/10 px-4 py-3 text-[14px] text-[#a01f2f]">Esta conversão falhou: {conv.error || "não reconhecemos lançamentos"}. Tente um PDF com texto selecionável ou o CSV/OFX do banco. <Link href="/dashboard/nova-conversao" className="font-semibold underline">Enviar de novo</Link></p>}
      {msg && <p role="status" className="rounded-xl border border-[#e6dccf] bg-[#fffdf9] px-4 py-3 text-[14px]">{msg} {msg.includes("plano") && <Link href="/dashboard/assinatura" className="font-semibold text-[#c2410c] underline">Ver planos</Link>}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        {[["Entradas", conv.total_credit, "text-[#0f7b55]"], ["Saídas", -conv.total_debit, "text-[#c8283a]"], ["Resultado do período", conv.total_credit - conv.total_debit, conv.total_credit >= conv.total_debit ? "text-[#0f7b55]" : "text-[#c8283a]"]].map(([l, v, c]) => (
          <Card key={l as string} className="p-5"><p className="text-[13.5px] text-[#5b5b63]">{l}</p><p className={`mt-1 font-display text-[24px] font-semibold tabular-nums ${c}`}>{brl(v as number)}</p></Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-[22px] bg-[#101010] p-4 text-white sm:flex-row sm:items-center sm:pl-6">
        <div className="flex-1">
          <p className="font-display text-[16px] font-semibold">Baixar planilha</p>
          <p className="text-[13px] text-white/60">{filtrando ? `Só os ${filtradas.length} lançamentos filtrados` : `Os ${txs.length} lançamentos`}, com data, descrição, categoria, valor e saldo.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {EXPORTS.map(([f, l]) => {
            const bloqueado = !permitidos.includes(f);
            return (
              <button key={f} onClick={() => exportar(f)} disabled={ocupado === f || !txs.length} className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-semibold ${bloqueado ? "border border-white/25 text-white/55" : f === "xlsx" ? "bg-[#ff4f01] text-[#101010]" : "bg-white text-[#101010]"}`}>
                {bloqueado ? <Lock className="size-3.5" /> : <Download className="size-4" />}{ocupado === f ? "Gerando…" : l}
              </button>
            );
          })}
        </div>
      </div>

      {txs.length > 0 && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-[#e6dccf] p-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8a8073]" />
              <input className={`${campo} pl-9`} placeholder="Buscar na descrição" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar na descrição" />
            </label>
            <select className={`${campo} lg:w-56`} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoria">
              <option value="todas">Todas as categorias</option>
              {categorias.map(([c, v]) => <option key={c} value={c}>{c} ({v.n})</option>)}
            </select>
            <div role="tablist" className="flex gap-1">
              {([["todos", "Tudo"], ["credit", "Entradas"], ["debit", "Saídas"]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tipo === k} onClick={() => setTipo(k)} className={`h-9 rounded-full px-3.5 text-[13.5px] font-semibold ${tipo === k ? "bg-[#101010] text-white" : "border border-[#d9cfc3] hover:bg-[#f1e6d8]"}`}>{l}</button>)}
            </div>
            <button className={botao.fantasma} onClick={recategorizar} disabled={ocupado === "cat"} title="Aplica de novo as regras de categoria"><WandSparkles className="size-4" /> {ocupado === "cat" ? "Aplicando…" : "Recategorizar"}</button>
          </div>
          {filtrando && <p className="border-b border-[#e6dccf] bg-[#f8eee2] px-4 py-2 text-[13px] text-[#5b5b63]">{filtradas.length} de {txs.length} lançamentos · soma <b className={somaFiltro >= 0 ? "text-[#0f7b55]" : "text-[#c8283a]"}>{brl(somaFiltro)}</b></p>}
          <div className="max-h-[70vh] overflow-auto">
            <table className="w-full min-w-[640px] text-[14px]">
              <thead className="sticky top-0 z-10 bg-[#f8eee2] text-left text-[12px] font-bold uppercase tracking-[0.06em] text-[#5b5b63]">
                <tr><th className="px-4 py-3">Data</th><th className="px-3 py-3">Descrição</th><th className="px-3 py-3">Categoria</th><th className="px-3 py-3 text-right">Valor</th><th className="px-4 py-3 text-right">Saldo</th></tr>
              </thead>
              <tbody className="divide-y divide-[#efe5d8]">
                {filtradas.map((t) => (
                  <tr key={t.id} className="hover:bg-[#f8eee2]">
                    <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-[#5b5b63]">{dataBr(t.tx_date) || "Sem data"}</td>
                    <td className="px-3 py-2.5">{t.description}</td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-1.5">
                        <select value={t.category || ""} onChange={(e) => mudarCategoria(t, e.target.value)} aria-label={`Categoria de ${t.description}`} className="h-8 max-w-[180px] rounded-full border border-[#d9cfc3] bg-[#fffdf9] px-2.5 text-[12.5px] font-semibold outline-none focus:border-[#101010]">
                          {!t.category && <option value="">Sem categoria</option>}
                          {[...new Set([...(t.category ? [t.category] : []), ...CATEGORIES])].map((c) => <option key={c}>{c}</option>)}
                        </select>
                        {salvo === t.id && <Check className="size-4 text-[#0f7b55]" aria-label="Salvo" />}
                      </span>
                    </td>
                    <td className={`whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums ${t.amount < 0 ? "text-[#c8283a]" : "text-[#0f7b55]"}`}>{brl(t.amount)}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-[#5b5b63]">{t.balance != null ? brl(t.balance) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtradas.length === 0 && <p className="px-4 py-10 text-center text-[14px] text-[#5b5b63]">Nenhum lançamento com esses filtros.</p>}
          </div>
        </Card>
      )}
    </div>
  );
}

export default function ResultadoPage() {
  return <Suspense fallback={<Carregando />}><ResultadoInner /></Suspense>;
}
