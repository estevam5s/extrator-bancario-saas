"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleX, FileText, LoaderCircle, Upload, X } from "lucide-react";
import { useAuth, authFetch } from "@/contexts/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, Progress, botao } from "@/components/ui/painel";
import { invalidar, useApi, type DashboardData } from "@/hooks/use-painel";

type Item = { id: string; file: File; estado: "fila" | "enviando" | "ok" | "erro"; progresso: number; msg?: string; conversao?: string; lancamentos?: number };
const ACEITOS = /\.(pdf|csv|ofx|txt)$/i;
const MAX = 15 * 1024 * 1024;

export default function NovaConversaoPage() {
  const router = useRouter();
  const { sub, isAdmin } = useAuth();
  const { data: uso } = useApi<DashboardData>("/api/dashboard");
  const input = useRef<HTMLInputElement>(null);
  const [itens, setItens] = useState<Item[]>([]);
  const [arrastando, setArrastando] = useState(false);
  const [rodando, setRodando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const lote = isAdmin || (sub?.limits as { batch?: boolean })?.batch === true;

  function adicionar(lista: FileList | null) {
    if (!lista?.length) return;
    setAviso(null);
    const arquivos = [...lista];
    const ruins = arquivos.filter((f) => !ACEITOS.test(f.name) || f.size > MAX);
    const bons = arquivos.filter((f) => ACEITOS.test(f.name) && f.size <= MAX);
    if (ruins.length) setAviso(`${ruins.map((f) => f.name).join(", ")}: use PDF, CSV ou OFX de até 15 MB.`);
    if (!lote && bons.length + itens.filter((i) => i.estado !== "ok").length > 1) setAviso("Enviar vários arquivos de uma vez faz parte do plano Pro. Mandamos só o primeiro.");
    const novos = (lote ? bons : bons.slice(0, 1)).map((file) => ({ id: `${file.name}-${file.size}-${Math.random()}`, file, estado: "fila" as const, progresso: 0 }));
    setItens((atual) => (lote ? [...atual.filter((i) => i.estado !== "ok"), ...novos] : novos));
  }

  const atualizar = (id: string, p: Partial<Item>) => setItens((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));

  async function converterUm(item: Item) {
    atualizar(item.id, { estado: "enviando", progresso: 10, msg: undefined });
    const tick = setInterval(() => setItens((l) => l.map((i) => (i.id === item.id && i.estado === "enviando" ? { ...i, progresso: Math.min(92, i.progresso + 4) } : i))), 700);
    const ctrl = new AbortController();
    const limite = setTimeout(() => ctrl.abort(), 240_000);
    try {
      const fd = new FormData(); fd.append("file", item.file);
      const r = await authFetch("/api/convert", { method: "POST", body: fd, signal: ctrl.signal });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { atualizar(item.id, { estado: "erro", progresso: 0, msg: d.error || "Falha na conversão.", conversao: d.conversion_id }); return null; }
      atualizar(item.id, { estado: "ok", progresso: 100, conversao: d.conversion_id, lancamentos: d.tx_count, msg: `${d.tx_count} lançamentos${d.bank ? ` · ${d.bank}` : ""}${d.ai ? " · lido com IA" : ""}` });
      return d.conversion_id as string;
    } catch (e) {
      atualizar(item.id, { estado: "erro", progresso: 0, msg: (e as Error).name === "AbortError" ? "Demorou demais. Tente um PDF menor." : "Falha de conexão. Tente de novo." });
      return null;
    } finally { clearInterval(tick); clearTimeout(limite); }
  }

  async function converter() {
    setRodando(true); setAviso(null);
    const fila = itens.filter((i) => i.estado === "fila" || i.estado === "erro");
    let ultimo: string | null = null, ok = 0;
    for (const i of fila) { const id = await converterUm(i); if (id) { ultimo = id; ok++; } }
    setRodando(false);
    invalidar("/api/");
    if (fila.length === 1 && ultimo) router.push(`/dashboard/resultado?id=${ultimo}`);
    else if (fila.length > 1) setAviso(`${ok} de ${fila.length} arquivos convertidos.`);
  }

  const pendentes = itens.filter((i) => i.estado === "fila" || i.estado === "erro").length;
  const pct = (u: number, l: number) => (l === -1 ? 0 : (u / Math.max(1, l)) * 100);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Nova conversão" description={lote ? "Arraste um ou vários extratos. Cada arquivo vira uma conversão separada no histórico." : "Envie o extrato do banco. Os lançamentos já saem com data, valor, saldo e categoria."} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <div
            onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastando(false); adicionar(e.dataTransfer.files); }}
            className={`flex flex-col items-center rounded-[26px] border-2 border-dashed px-6 py-12 text-center transition ${arrastando ? "border-[#ff4f01] bg-[#ff4f01]/[0.06]" : "border-[#cfc4b6] bg-[#fffdf9]"}`}
          >
            <span className="grid size-16 place-items-center rounded-full bg-[#101010] text-[#ff4f01]"><Upload className="size-7" /></span>
            <p className="mt-5 font-display text-[22px] font-semibold">Arraste {lote ? "os extratos" : "o extrato"} aqui</p>
            <p className="mt-1 text-[14px] text-[#5b5b63]">PDF com texto, CSV ou OFX, até 15 MB{lote ? " cada" : ""}. PDF escaneado é lido com IA quando possível.</p>
            <input ref={input} type="file" multiple={lote} accept=".pdf,.csv,.ofx,.txt" className="hidden" onChange={(e) => { adicionar(e.target.files); e.target.value = ""; }} />
            <button type="button" onClick={() => input.current?.click()} className={`${botao.contorno} mt-6`} disabled={rodando}>Escolher {lote ? "arquivos" : "arquivo"}</button>
          </div>

          {aviso && <p role="status" className="rounded-xl border border-[#e6dccf] bg-[#fffdf9] px-4 py-3 text-[14px]">{aviso} {aviso.includes("Pro") && <Link href="/dashboard/assinatura" className="font-semibold text-[#c2410c] underline">Ver o Pro</Link>}</p>}

          {itens.length > 0 && (
            <Card>
              <ul className="divide-y divide-[#efe5d8]">
                {itens.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${i.estado === "ok" ? "bg-[#0f7b55]/10 text-[#0f7b55]" : i.estado === "erro" ? "bg-[#c8283a]/10 text-[#c8283a]" : "bg-[#f1e6d8] text-[#101010]"}`}>
                      {i.estado === "ok" ? <CircleCheck className="size-4" /> : i.estado === "erro" ? <CircleX className="size-4" /> : i.estado === "enviando" ? <LoaderCircle className="size-4 animate-spin" /> : <FileText className="size-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold">{i.file.name}</p>
                      {i.estado === "enviando" ? <div className="mt-1.5 flex items-center gap-2"><Progress value={i.progresso} label={`Enviando ${i.file.name}`} /><span className="text-[12px] tabular-nums text-[#5b5b63]">{i.progresso}%</span></div>
                        : <p className={`truncate text-[12.5px] ${i.estado === "erro" ? "text-[#c8283a]" : "text-[#5b5b63]"}`}>{i.msg || `${Math.max(1, Math.round(i.file.size / 1024))} KB · pronto para converter`}</p>}
                    </div>
                    {i.estado === "ok" && i.conversao && <Link href={`/dashboard/resultado?id=${i.conversao}`} className={botao.fantasma}>Abrir</Link>}
                    {(i.estado === "fila" || i.estado === "erro") && !rodando && <button onClick={() => setItens((l) => l.filter((x) => x.id !== i.id))} aria-label={`Tirar ${i.file.name}`} className="grid size-8 place-items-center rounded-full hover:bg-[#f1e6d8]"><X className="size-4" /></button>}
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between gap-3 border-t border-[#e6dccf] px-4 py-3 sm:px-5">
                <span className="text-[13px] text-[#5b5b63]">{pendentes} na fila</span>
                <button className={botao.laranja} onClick={converter} disabled={!pendentes || rodando}>{rodando ? "Convertendo…" : pendentes > 1 ? `Converter ${pendentes} arquivos` : "Converter extrato"}</button>
              </div>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>Seu limite neste mês</CardTitle><CardDescription>Cada arquivo conta uma conversão; o PDF conta suas páginas</CardDescription></CardHeader>
            <CardContent className="flex flex-col gap-4">
              {uso ? [["Conversões", uso.conversions_month, uso.conversions_limit], ["Páginas", uso.pages_used, uso.pages_limit]].map(([n, u, l]) => (
                <div key={n as string}>
                  <div className="mb-1.5 flex justify-between text-[13.5px]"><span className="font-semibold">{n}</span><span className="tabular-nums text-[#5b5b63]">{u}/{l === -1 ? "sem limite" : l}</span></div>
                  <Progress value={(l as number) === -1 ? 3 : pct(u as number, l as number)} label={n as string} tom={pct(u as number, l as number) >= 90 ? "vermelho" : "laranja"} />
                </div>
              )) : <div className="h-20 animate-pulse rounded-xl bg-[#f6eadb]" />}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Para sair certo</CardTitle></CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3 text-[13.5px] text-[#3a3a40]">
                <li><b>Prefira o PDF original</b> do internet banking. Foto ou digitalização leva mais tempo.</li>
                <li><b>Um período por arquivo.</b> Para juntar meses, converta cada um e use “Mesclar” no histórico{lote ? "" : " (plano Pro)"}.</li>
                <li><b>CSV e OFX</b> do banco são lidos na hora e contam como uma página.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
