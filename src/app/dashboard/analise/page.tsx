"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";
import { ArrowDownRight, ArrowUpRight, Download, Layers, Scale, Tags, WandSparkles } from "lucide-react";
import { authFetch } from "@/contexts/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, ChartTip, PageHeader, Progress, StatCard, Vazio, botao, brl, brlCurto, campo, dataBr } from "@/components/ui/painel";
import { invalidar, useApi } from "@/hooks/use-painel";

type Analise = {
  count: number; credit: number; debit: number; net: number; uncategorized: number; truncated: boolean
  months: { month: string; credit: number; debit: number; net: number }[]
  categories: { category: string; total: number; count: number; kind: "credit" | "debit" }[]
  banks: { bank: string; credit: number; debit: number; count: number }[]
  top_debits: Lanc[]; top_credits: Lanc[]
  flow: { day: string; net: number; cumulative: number }[]
};
type Lanc = { tx_date: string | null; description: string | null; amount: number; category: string; bank: string | null; conversion_id: string };

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const rotuloMes = (m: string) => (/^\d{4}-\d{2}$/.test(m) ? `${MESES[Number(m.slice(5)) - 1]}/${m.slice(2, 4)}` : m);
const iso = (d: Date) => d.toISOString().slice(0, 10);

const PERIODOS = [
  { id: "tudo", label: "Tudo" },
  { id: "12m", label: "12 meses" },
  { id: "3m", label: "3 meses" },
  { id: "mes", label: "Este mês" },
  { id: "custom", label: "Escolher" },
] as const;

function intervalo(p: string, de: string, ate: string): [string, string] {
  const hoje = new Date();
  if (p === "mes") return [iso(new Date(hoje.getFullYear(), hoje.getMonth(), 1)), ""];
  if (p === "3m") return [iso(new Date(hoje.getFullYear(), hoje.getMonth() - 2, 1)), ""];
  if (p === "12m") return [iso(new Date(hoje.getFullYear(), hoje.getMonth() - 11, 1)), ""];
  if (p === "custom") return [de, ate];
  return ["", ""];
}

export default function AnalisePage() {
  const [periodo, setPeriodo] = useState<string>("tudo");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [aba, setAba] = useState<"debit" | "credit">("debit");
  const [categorizando, setCategorizando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [from, to] = intervalo(periodo, de, ate);
  const qs = new URLSearchParams({ ...(from && { from }), ...(to && { to }) }).toString();
  const { data: a, carregando, erro, recarregar } = useApi<Analise>(`/api/analytics${qs ? `?${qs}` : ""}`);

  const cats = useMemo(() => (a?.categories || []).filter((c) => c.kind === aba), [a, aba]);
  const totalAba = cats.reduce((s, c) => s + c.total, 0);

  async function categorizar() {
    setCategorizando(true); setAviso(null);
    const r = await authFetch("/api/transactions", { method: "POST", body: JSON.stringify({ only_empty: true }) });
    const d = await r.json().catch(() => ({}));
    setCategorizando(false);
    setAviso(r.ok ? `${d.updated} lançamentos receberam categoria.` : d.error || "Não foi possível categorizar.");
    invalidar("/api/analytics"); recarregar();
  }

  function baixarRelatorio() {
    if (!a) return;
    const linhas = [["Seção", "Nome", "Entradas (R$)", "Saídas (R$)", "Resultado (R$)", "Lançamentos"]];
    for (const m of a.months) linhas.push(["Mês", m.month, (m.credit / 100).toFixed(2), (m.debit / 100).toFixed(2), (m.net / 100).toFixed(2), ""]);
    for (const c of a.categories) linhas.push(["Categoria", c.category, c.kind === "credit" ? (c.total / 100).toFixed(2) : "", c.kind === "debit" ? (c.total / 100).toFixed(2) : "", "", String(c.count)]);
    for (const b of a.banks) linhas.push(["Banco", b.bank, (b.credit / 100).toFixed(2), (b.debit / 100).toFixed(2), ((b.credit - b.debit) / 100).toFixed(2), String(b.count)]);
    const csv = "\ufeff" + linhas.map((l) => l.map((x) => `"${String(x).replace(/"/g, '""').replace(".", ",")}"`).join(";")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const el = document.createElement("a"); el.href = url; el.download = `bankflow-analise-${iso(new Date())}.csv`; el.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Análise"
        description="Entradas, saídas e categorias de todos os extratos que você converteu."
        action={<button className={botao.contorno} onClick={baixarRelatorio} disabled={!a?.count}><Download className="size-4" /> Baixar resumo (CSV)</button>}
      />

      <div className="flex flex-col gap-3 rounded-[22px] border border-[#e6dccf] bg-[#fffdf9] p-3 sm:flex-row sm:items-center">
        <div role="tablist" aria-label="Período" className="flex flex-wrap gap-1">
          {PERIODOS.map((p) => (
            <button key={p.id} role="tab" aria-selected={periodo === p.id} onClick={() => setPeriodo(p.id)} className={`h-9 rounded-full px-4 text-[13.5px] font-semibold ${periodo === p.id ? "bg-[#101010] text-white" : "hover:bg-[#f1e6d8]"}`}>{p.label}</button>
          ))}
        </div>
        {periodo === "custom" && (
          <div className="flex items-center gap-2 sm:ml-auto">
            <input type="date" aria-label="De" value={de} onChange={(e) => setDe(e.target.value)} className={`${campo} w-auto`} />
            <span className="text-[13px] text-[#5b5b63]">até</span>
            <input type="date" aria-label="Até" value={ate} onChange={(e) => setAte(e.target.value)} className={`${campo} w-auto`} />
          </div>
        )}
      </div>

      {erro && <Card><Vazio titulo="Não foi possível carregar a análise" texto={erro} acao={<button className={botao.tinta} onClick={recarregar}>Tentar de novo</button>} /></Card>}

      {a && a.uncategorized > 0 && (
        <div className="flex flex-col gap-3 rounded-[22px] border border-[#101010] bg-[#ff4f01]/10 p-4 sm:flex-row sm:items-center">
          <WandSparkles className="size-5 shrink-0 text-[#c2410c]" />
          <p className="flex-1 text-[14px]"><b>{a.uncategorized.toLocaleString("pt-BR")} lançamentos</b> foram convertidos antes da categorização automática. A análise já estima a categoria deles; grave de vez para usar nos filtros e nas planilhas.</p>
          <button className={botao.tinta} onClick={categorizar} disabled={categorizando}>{categorizando ? "Categorizando…" : "Categorizar agora"}</button>
        </div>
      )}
      {aviso && <p className="rounded-xl border border-[#e6dccf] bg-[#fffdf9] px-4 py-3 text-[14px]">{aviso}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Entradas" icon={ArrowUpRight} value={a ? brlCurto(a.credit) : "…"} hint={a ? brl(a.credit) : undefined} />
        <StatCard label="Saídas" icon={ArrowDownRight} value={a ? brlCurto(a.debit) : "…"} hint={a ? brl(a.debit) : undefined} />
        <StatCard label="Resultado" icon={Scale} value={a ? brlCurto(a.net) : "…"} hint={a ? (a.net >= 0 ? "Entrou mais do que saiu" : "Saiu mais do que entrou") : undefined} tendencia={a ? (a.net >= 0 ? "sobe" : "desce") : null} />
        <StatCard label="Lançamentos" icon={Layers} value={a ? a.count.toLocaleString("pt-BR") : "…"} hint={a?.truncated ? "Mostrando os primeiros 20 mil" : a ? `${a.banks.length} banco(s)` : undefined} />
      </div>

      {a && a.count === 0 ? (
        <Card><Vazio titulo="Sem lançamentos neste período" texto="Converta um extrato ou escolha outro período." acao={<Link href="/dashboard/nova-conversao" className={botao.laranja}>Enviar extrato</Link>} /></Card>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
            <Card>
              <CardHeader><CardTitle>Entradas e saídas por mês</CardTitle><CardDescription>Soma dos lançamentos pela data do extrato</CardDescription></CardHeader>
              <CardContent>
                <div className="h-64">
                  {carregando && !a ? <div className="h-full animate-pulse rounded-2xl bg-[#f6eadb]" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={(a?.months || []).map((m) => ({ ...m, rotulo: rotuloMes(m.month) }))} margin={{ left: 4, right: 4, top: 8 }} barGap={2}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e6dccf" />
                        <XAxis dataKey="rotulo" tickLine={false} axisLine={false} tick={{ fill: "#5b5b63", fontSize: 12 }} />
                        <YAxis tickLine={false} axisLine={false} width={58} tickFormatter={(v) => brlCurto(v).replace("R$ ", "")} tick={{ fill: "#5b5b63", fontSize: 11 }} />
                        <Tooltip content={<ChartTip formato={brl} />} cursor={{ fill: "#f6eadb" }} />
                        <Bar name="Entradas" dataKey="credit" fill="#101010" radius={[6, 6, 0, 0]} maxBarSize={28} />
                        <Bar name="Saídas" dataKey="debit" fill="#ff4f01" radius={[6, 6, 0, 0]} maxBarSize={28} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <Legenda itens={[["#101010", "Entradas"], ["#ff4f01", "Saídas"]]} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Fluxo acumulado</CardTitle><CardDescription>Resultado somado dia a dia no período</CardDescription></CardHeader>
              <CardContent>
                <div className="h-64">
                  {carregando && !a ? <div className="h-full animate-pulse rounded-2xl bg-[#f6eadb]" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={(a?.flow || []).map((f) => ({ ...f, rotulo: dataBr(f.day).slice(0, 5) }))} margin={{ left: 4, right: 8, top: 8 }}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e6dccf" />
                        <XAxis dataKey="rotulo" tickLine={false} axisLine={false} minTickGap={24} tick={{ fill: "#5b5b63", fontSize: 12 }} />
                        <YAxis tickLine={false} axisLine={false} width={58} tickFormatter={(v) => brlCurto(v).replace("R$ ", "")} tick={{ fill: "#5b5b63", fontSize: 11 }} />
                        <ReferenceLine y={0} stroke="#101010" strokeOpacity={0.4} />
                        <Tooltip content={<ChartTip formato={brl} />} />
                        <Line name="Acumulado" dataKey="cumulative" type="monotone" stroke="#ff4f01" strokeWidth={2.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-5 [&>*]:min-w-0">
            <Card className="xl:col-span-3">
              <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
                <div><CardTitle>Por categoria</CardTitle><CardDescription>Quanto cada categoria pesa no total</CardDescription></div>
                <div role="tablist" className="mt-2 flex gap-1 sm:mt-0">
                  {(["debit", "credit"] as const).map((k) => (
                    <button key={k} role="tab" aria-selected={aba === k} onClick={() => setAba(k)} className={`h-8 rounded-full px-3 text-[13px] font-semibold ${aba === k ? "bg-[#101010] text-white" : "border border-[#d9cfc3] hover:bg-[#f1e6d8]"}`}>{k === "debit" ? "Saídas" : "Entradas"}</button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                {cats.length === 0 ? <p className="py-8 text-center text-[14px] text-[#5b5b63]">Nada nesta direção.</p> : (
                  <ul className="flex flex-col gap-3.5">
                    {cats.slice(0, 12).map((c) => (
                      <li key={c.category}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[14px]">
                          <span className="truncate font-semibold">{c.category} <span className="font-normal text-[#8a8073]">· {c.count}</span></span>
                          <span className="shrink-0 tabular-nums"><b>{brl(c.total)}</b> <span className="text-[12.5px] text-[#5b5b63]">{Math.round((c.total / Math.max(1, totalAba)) * 100)}%</span></span>
                        </div>
                        <Progress value={(c.total / Math.max(1, cats[0].total)) * 100} label={c.category} tom={aba === "debit" ? "laranja" : "tinta"} />
                      </li>
                    ))}
                  </ul>
                )}
                <Link href="/dashboard/regras" className={`${botao.fantasma} mt-4`}><Tags className="size-4" /> Ajustar regras de categoria</Link>
              </CardContent>
            </Card>

            <Card className="xl:col-span-2">
              <CardHeader><CardTitle>Por banco</CardTitle><CardDescription>Lançamentos e resultado de cada banco</CardDescription></CardHeader>
              <CardContent>
                <ul className="divide-y divide-[#efe5d8]">
                  {(a?.banks || []).map((b) => (
                    <li key={b.bank} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0"><p className="truncate text-[14px] font-semibold">{b.bank}</p><p className="text-[12.5px] text-[#5b5b63]">{b.count} lançamentos</p></div>
                      <span className={`shrink-0 text-[14px] font-semibold tabular-nums ${b.credit - b.debit >= 0 ? "text-[#0f7b55]" : "text-[#c8283a]"}`}>{brl(b.credit - b.debit)}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
            <ListaMaiores titulo="Maiores saídas" itens={a?.top_debits || []} />
            <ListaMaiores titulo="Maiores entradas" itens={a?.top_credits || []} />
          </div>
        </>
      )}
    </div>
  );
}

function Legenda({ itens }: { itens: [string, string][] }) {
  return <div className="mt-3 flex flex-wrap gap-4 text-[12.5px] text-[#5b5b63]">{itens.map(([c, n]) => <span key={n} className="flex items-center gap-2"><span className="size-2.5 rounded-sm" style={{ background: c }} />{n}</span>)}</div>;
}

function ListaMaiores({ titulo, itens }: { titulo: string; itens: Lanc[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>{titulo}</CardTitle><CardDescription>Os lançamentos de maior valor no período</CardDescription></CardHeader>
      <CardContent className="pt-2">
        {itens.length === 0 ? <p className="py-6 text-center text-[14px] text-[#5b5b63]">Nada aqui.</p> : (
          <ul className="divide-y divide-[#efe5d8]">
            {itens.map((t, i) => (
              <li key={i}>
                <Link href={`/dashboard/resultado?id=${t.conversion_id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-[#f8eee2]">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold">{t.description || "Sem descrição"}</p>
                    <p className="truncate text-[12.5px] text-[#5b5b63]">{dataBr(t.tx_date)} · {t.category}{t.bank ? ` · ${t.bank}` : ""}</p>
                  </div>
                  <span className={`shrink-0 text-[14px] font-semibold tabular-nums ${t.amount < 0 ? "text-[#c8283a]" : "text-[#0f7b55]"}`}>{brl(t.amount)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
