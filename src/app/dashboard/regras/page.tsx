"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Lock, Plus, Trash2, WandSparkles } from "lucide-react";
import { authFetch } from "@/contexts/auth-context";
import { categorize, type Rule } from "@/lib/categorize";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Carregando, PageHeader, botao, campo } from "@/components/ui/painel";
import { invalidar, useApi } from "@/hooks/use-painel";

type Resp = { rules: Rule[]; categories: string[]; allowed: boolean };

export default function RegrasPage() {
  const { data, carregando } = useApi<Resp>("/api/rules");
  const [regras, setRegras] = useState<Rule[]>([]);
  const [nova, setNova] = useState<Rule>({ match: "", category: "" });
  const [teste, setTeste] = useState("PIX ENVIADO POSTO IPIRANGA");
  const [valorTeste, setValorTeste] = useState<"debit" | "credit">("debit");
  const [estado, setEstado] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [aplicando, setAplicando] = useState(false);

  useEffect(() => { if (data) setRegras(data.rules); }, [data]);
  const mudou = useMemo(() => JSON.stringify(regras) !== JSON.stringify(data?.rules || []), [regras, data]);
  const resultadoTeste = categorize(teste, valorTeste === "debit" ? -100 : 100, regras);
  const regraQueBateu = regras.find((r) => r.match && teste.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(r.match.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()));

  if (carregando && !data) return <Carregando />;
  const liberado = !!data?.allowed;

  function adicionar() {
    if (nova.match.trim().length < 2 || nova.category.trim().length < 2) { setEstado({ tipo: "erro", texto: "Preencha o texto (2 letras ou mais) e a categoria." }); return; }
    setRegras((r) => [...r, { match: nova.match.trim(), category: nova.category.trim() }]);
    setNova({ match: "", category: nova.category }); setEstado(null);
  }
  async function salvar() {
    setSalvando(true); setEstado(null);
    const r = await authFetch("/api/rules", { method: "PUT", body: JSON.stringify({ rules: regras }) });
    const d = await r.json().catch(() => ({}));
    setSalvando(false);
    if (!r.ok) { setEstado({ tipo: "erro", texto: d.error || "Não foi possível salvar." }); return; }
    setRegras(d.rules); invalidar("/api/rules");
    setEstado({ tipo: "ok", texto: "Regras salvas. Elas valem para as próximas conversões." });
  }
  async function aplicar() {
    setAplicando(true); setEstado(null);
    const r = await authFetch("/api/transactions", { method: "POST", body: JSON.stringify({}) });
    const d = await r.json().catch(() => ({}));
    setAplicando(false);
    invalidar("/api/analytics");
    setEstado(r.ok ? { tipo: "ok", texto: `${d.updated.toLocaleString("pt-BR")} lançamentos mudaram de categoria.` } : { tipo: "erro", texto: d.error || "Falhou." });
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Regras de categoria"
        description="Todo lançamento sai com uma categoria. Suas regras vêm antes das automáticas: se a descrição tiver o texto, recebe a categoria que você escolheu."
      />

      {!liberado && (
        <div className="flex flex-col gap-3 rounded-[22px] bg-[#101010] p-5 text-white sm:flex-row sm:items-center">
          <Lock className="size-5 shrink-0 text-[#ff4f01]" />
          <p className="flex-1 text-[14.5px]">A categorização automática vale em todos os planos. Criar regras próprias faz parte do <b>Pro</b>. Você pode testar abaixo como elas funcionariam.</p>
          <Link href="/dashboard/assinatura" className={botao.laranja}>Ver o Pro</Link>
        </div>
      )}

      {estado && <p role="status" className={`rounded-xl border px-4 py-3 text-[14px] ${estado.tipo === "ok" ? "border-[#0f7b55]/30 bg-[#0f7b55]/10 text-[#0b5e41]" : "border-[#c8283a]/30 bg-[#c8283a]/10 text-[#a01f2f]"}`}>{estado.texto}</p>}

      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Suas regras</CardTitle>
            <CardDescription>A primeira que combinar ganha. Maiúsculas e acentos não importam.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <form onSubmit={(e) => { e.preventDefault(); adicionar(); }} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input className={campo} placeholder="Texto na descrição (ex.: ifood)" value={nova.match} onChange={(e) => setNova({ ...nova, match: e.target.value })} aria-label="Texto na descrição" maxLength={60} />
              <input className={campo} list="bf-categorias" placeholder="Categoria (ex.: Alimentação)" value={nova.category} onChange={(e) => setNova({ ...nova, category: e.target.value })} aria-label="Categoria" maxLength={40} />
              <datalist id="bf-categorias">{(data?.categories || []).map((c) => <option key={c} value={c} />)}</datalist>
              <button type="submit" className={botao.tinta}><Plus className="size-4" /> Adicionar</button>
            </form>

            {regras.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#d9cfc3] px-4 py-8 text-center text-[14px] text-[#5b5b63]">Nenhuma regra ainda. Exemplo: texto “aluguel” com a categoria “Aluguel”.</p>
            ) : (
              <ol className="divide-y divide-[#efe5d8] rounded-2xl border border-[#e6dccf]">
                {regras.map((r, i) => (
                  <li key={`${r.match}-${i}`} className="flex items-center gap-3 px-4 py-3">
                    <span className="w-6 text-[12px] font-semibold text-[#8a8073] tabular-nums">{i + 1}</span>
                    <span className="min-w-0 flex-1 text-[14px]">contém <b className="break-all">“{r.match}”</b></span>
                    <Badge tom="laranja">{r.category}</Badge>
                    <button type="button" onClick={() => setRegras(regras.filter((_, j) => j !== i))} aria-label={`Remover a regra ${r.match}`} className="grid size-8 place-items-center rounded-full text-[#5b5b63] hover:bg-[#c8283a]/10 hover:text-[#c8283a]"><Trash2 className="size-4" /></button>
                  </li>
                ))}
              </ol>
            )}

            <div className="flex flex-wrap gap-2">
              <button className={botao.laranja} onClick={salvar} disabled={!liberado || !mudou || salvando}>{salvando ? "Salvando…" : "Salvar regras"}</button>
              <button className={botao.contorno} onClick={aplicar} disabled={aplicando || mudou}><WandSparkles className="size-4" /> {aplicando ? "Aplicando…" : "Reaplicar em tudo que já converti"}</button>
            </div>
            {mudou && <p className="text-[12.5px] text-[#5b5b63]">Salve antes de reaplicar nas conversões antigas.</p>}
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Testar uma descrição</CardTitle>
            <CardDescription>Veja que categoria um lançamento receberia</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <input className={campo} value={teste} onChange={(e) => setTeste(e.target.value)} aria-label="Descrição de teste" />
            <div role="radiogroup" className="flex gap-1">
              {(["debit", "credit"] as const).map((k) => (
                <button key={k} role="radio" aria-checked={valorTeste === k} onClick={() => setValorTeste(k)} className={`h-8 rounded-full px-3 text-[13px] font-semibold ${valorTeste === k ? "bg-[#101010] text-white" : "border border-[#d9cfc3]"}`}>{k === "debit" ? "Saída" : "Entrada"}</button>
              ))}
            </div>
            <div className="rounded-2xl bg-[#f6eadb] p-4">
              <p className="text-[12.5px] text-[#5b5b63]">Categoria</p>
              <p className="font-display text-[22px] font-semibold">{resultadoTeste}</p>
              <p className="mt-1 text-[12.5px] text-[#5b5b63]">{regraQueBateu ? `Pela sua regra “${regraQueBateu.match}”.` : "Pela regra automática do BankFlow."}</p>
            </div>
            <div>
              <p className="mb-2 text-[12.5px] font-semibold text-[#5b5b63]">Categorias automáticas</p>
              <div className="flex flex-wrap gap-1.5">{(data?.categories || []).map((c) => <Badge key={c}>{c}</Badge>)}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
