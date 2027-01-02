"use client";

import Link from "next/link";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, ChartColumn, CircleCheck, CircleX, Clock, FilePlus2, FileText, Landmark, Layers, Gauge } from "lucide-react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, ChartTip, Progress, StatCard, Vazio, botao, brlCurto, quando } from "@/components/ui/painel";
import { useApi, type DashboardData } from "@/hooks/use-painel";

function variacao(atual: number, anterior: number, unidade: string) {
  if (!anterior && !atual) return { hint: "Nada no mês passado", t: null as null };
  if (!anterior) return { hint: `${atual} ${unidade} neste mês`, t: "sobe" as const };
  const d = Math.round(((atual - anterior) / anterior) * 100);
  return { hint: `${d >= 0 ? "+" : ""}${d}% sobre o mês passado`, t: d >= 0 ? ("sobe" as const) : ("desce" as const) };
}
const pct = (u: number, l: number) => (l === -1 ? 0 : (u / Math.max(1, l)) * 100);

export default function VisaoGeral() {
  const { data: s, carregando, erro, recarregar } = useApi<DashboardData>("/api/dashboard");

  if (erro) return <Card><Vazio titulo="Não foi possível carregar o painel" texto={erro} acao={<button className={botao.tinta} onClick={recarregar}>Tentar de novo</button>} /></Card>;

  const v1 = s ? variacao(s.conversions_month, s.conversions_prev, "conversões") : null;
  const v2 = s ? variacao(s.tx_month, s.tx_prev, "lançamentos") : null;
  const semDados = s && s.total_conversions === 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] text-[#5b5b63]">
          {s ? <>Plano <b className="text-[#101010]">{s.plan_name}</b>{s.trial_ends_at && <> · teste até {new Date(s.trial_ends_at).toLocaleDateString("pt-BR")}</>}</> : "Carregando seus números…"}
        </p>
        <div className="flex gap-2">
          <Link href="/dashboard/analise" className={botao.contorno}><ChartColumn className="size-4" /> Análise</Link>
          <Link href="/dashboard/nova-conversao" className={botao.laranja}><FilePlus2 className="size-4" /> Nova conversão</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Conversões no mês" icon={FileText} value={s ? s.conversions_month : "…"} hint={v1?.hint} tendencia={v1?.t} />
        <StatCard label="Lançamentos extraídos" icon={Layers} value={s ? s.tx_month.toLocaleString("pt-BR") : "…"} hint={v2?.hint} tendencia={v2?.t} />
        <StatCard label="Páginas usadas" icon={Gauge} value={s ? `${s.pages_used}${s.pages_limit === -1 ? "" : ` / ${s.pages_limit}`}` : "…"} hint={s ? (s.pages_limit === -1 ? "Sem limite no seu plano" : `${Math.max(0, s.pages_limit - s.pages_used)} restantes até o fim do mês`) : undefined} />
        <StatCard label="Taxa de sucesso" icon={CircleCheck} value={s ? (s.success_rate == null ? "Sem dados" : `${s.success_rate}%`) : "…"} hint={s ? `${s.done} de ${s.total_conversions} conversões concluídas` : undefined} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversões por semana</CardTitle>
          <CardDescription>Arquivos enviados e planilhas concluídas nas últimas oito semanas</CardDescription>
        </CardHeader>
        <CardContent>
          {carregando && !s ? <div className="h-64 animate-pulse rounded-2xl bg-[#f6eadb]" /> : semDados ? (
            <Vazio titulo="Ainda sem conversões" texto="Envie o primeiro extrato e o gráfico começa a contar." acao={<Link href="/dashboard/nova-conversao" className={botao.laranja}>Enviar extrato</Link>} />
          ) : (
            <>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={s?.weeks || []} margin={{ left: 4, right: 8, top: 8 }} accessibilityLayer>
                    <defs>
                      <linearGradient id="bfConcluidas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff4f01" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#ff4f01" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e6dccf" />
                    <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} tick={{ fill: "#5b5b63", fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} tick={{ fill: "#5b5b63", fontSize: 12 }} />
                    <Tooltip content={<ChartTip />} cursor={{ stroke: "#101010", strokeDasharray: "3 3" }} />
                    <Area name="Enviadas" dataKey="sent" type="monotone" stroke="#101010" strokeDasharray="4 4" fill="none" strokeWidth={2} />
                    <Area name="Concluídas" dataKey="done" type="monotone" stroke="#ff4f01" fill="url(#bfConcluidas)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-[12.5px] text-[#5b5b63]">
                <span className="flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-[#101010]" /> Enviadas</span>
                <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-[#ff4f01]" /> Concluídas</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>Uso do plano</CardTitle>
            <CardDescription>O que já foi consumido neste mês</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {s && [
              { nome: "Conversões", usado: s.conversions_month, limite: s.conversions_limit, desc: "Cada arquivo enviado conta uma conversão." },
              { nome: "Páginas", usado: s.pages_used, limite: s.pages_limit, desc: "Páginas de PDF lidas. CSV e OFX contam uma." },
            ].map((u) => {
              const p = pct(u.usado, u.limite);
              return (
                <div key={u.nome} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14.5px] font-semibold">{u.nome}</h3>
                    <Badge tom={u.limite === -1 ? "verde" : p >= 90 ? "vermelho" : p >= 70 ? "laranja" : "neutro"}>{u.limite === -1 ? "Sem limite" : p >= 90 ? "No limite" : p >= 70 ? "Atenção" : "Folgado"}</Badge>
                  </div>
                  <p className="text-[12.5px] text-[#5b5b63]">{u.desc}</p>
                  <div className="flex items-center gap-3">
                    <Progress value={u.limite === -1 ? 3 : p} label={`${u.nome} usadas`} tom={p >= 90 ? "vermelho" : "laranja"} />
                    <span className="shrink-0 text-[12.5px] tabular-nums text-[#5b5b63]">{u.usado}/{u.limite === -1 ? "∞" : u.limite}</span>
                  </div>
                </div>
              );
            })}
            {s && (
              <div className="grid grid-cols-2 gap-3 border-t border-[#efe5d8] pt-4 text-[13px]">
                <div><p className="text-[#5b5b63]">Entradas lidas no mês</p><p className="font-display text-[18px] font-semibold text-[#0f7b55]">{brlCurto(s.credit_month)}</p></div>
                <div><p className="text-[#5b5b63]">Saídas lidas no mês</p><p className="font-display text-[18px] font-semibold text-[#c8283a]">{brlCurto(s.debit_month)}</p></div>
              </div>
            )}
            <Link href="/dashboard/assinatura" className={`${botao.contorno} self-start`}>Ver planos e limites</Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividade recente</CardTitle>
            <CardDescription>Os últimos arquivos enviados</CardDescription>
          </CardHeader>
          <CardContent>
            {!s ? <div className="h-48 animate-pulse rounded-2xl bg-[#f6eadb]" /> : s.recent.length === 0 ? (
              <Vazio titulo="Nada enviado ainda" texto="Suas conversões aparecem aqui assim que você enviar um extrato." />
            ) : (
              <ol className="flex flex-col gap-1">
                {s.recent.map((c) => {
                  const Icone = c.status === "done" ? CircleCheck : c.status === "error" ? CircleX : Clock;
                  return (
                    <li key={c.id}>
                      <Link href={`/dashboard/resultado?id=${c.id}`} className="-mx-2 flex items-start gap-3 rounded-xl px-2 py-2 hover:bg-[#f8eee2]">
                        <span className={`grid size-8 shrink-0 place-items-center rounded-full ${c.status === "done" ? "bg-[#0f7b55]/10 text-[#0f7b55]" : c.status === "error" ? "bg-[#c8283a]/10 text-[#c8283a]" : "bg-[#ff4f01]/12 text-[#c2410c]"}`}><Icone className="size-4" /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold">{c.file_name}</p>
                          <p className="truncate text-[12.5px] text-[#5b5b63]">
                            {c.status === "done" ? `${c.tx_count} lançamentos · ${c.bank || "banco não identificado"}` : c.status === "error" ? (c.error || "Falhou") : "Processando"}
                          </p>
                        </div>
                        <span className="shrink-0 pt-0.5 text-[12px] text-[#8a8073]">{quando(c.created_at)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
            <Link href="/dashboard/historico" className={`${botao.fantasma} mt-3`}>Ver o histórico completo <ArrowRight className="size-4" /></Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Bancos mais convertidos</CardTitle>
            <CardDescription>Contagem das conversões concluídas</CardDescription>
          </CardHeader>
          <CardContent>
            {!s?.banks.length ? <p className="py-6 text-center text-[13.5px] text-[#5b5b63]">Aparece depois da primeira conversão concluída.</p> : (
              <ul className="flex flex-col gap-3">
                {s.banks.map((b) => (
                  <li key={b.bank} className="flex items-center gap-3">
                    <Landmark className="size-4 shrink-0 text-[#8a8073]" />
                    <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{b.bank}</span>
                    <span className="w-24"><Progress value={(b.count / s.banks[0].count) * 100} label={b.bank} tom="tinta" /></span>
                    <span className="w-6 text-right text-[13px] tabular-nums text-[#5b5b63]">{b.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Link href="/dashboard/nova-conversao" className="group relative flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#101010] p-6 text-white lg:col-span-2 sm:p-8">
          <div className="relative z-10 max-w-md">
            <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#ff4f01]">Atalho: tecla N</p>
            <h2 className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.4px]">Mais um extrato para virar planilha?</h2>
            <p className="mt-2 text-[14.5px] text-white/70">PDF, CSV ou OFX. Os lançamentos já saem com categoria e você baixa em Excel, CSV, OFX ou QIF.</p>
          </div>
          <span className="relative z-10 mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#ff4f01] px-5 py-2.5 text-[14px] font-semibold text-[#101010] transition group-hover:bg-[#ff6a26]">Enviar extrato <ArrowRight className="size-4" /></span>
          <div aria-hidden="true" className="absolute -bottom-16 -right-10 size-64 rounded-full bg-[#ff4f01]/90 transition-transform duration-500 group-hover:scale-105" />
        </Link>
      </div>
    </div>
  );
}
