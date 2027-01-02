"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Combine, FilePlus2, Search, Trash2, X } from "lucide-react";
import { useAuth, authFetch } from "@/contexts/auth-context";
import { Card, PageHeader, StatusBadge, Vazio, Carregando, botao, campo, brl, dataBr, quando } from "@/components/ui/painel";
import { baixar, invalidar, useApi } from "@/hooks/use-painel";

type Conv = { id: string; file_name: string; bank: string | null; file_type: string; status: string; error: string | null; tx_count: number; pages: number; total_credit: number; total_debit: number; period_start: string | null; period_end: string | null; created_at: string };
const STATUS = [["todos", "Todos"], ["done", "Concluídas"], ["processing", "Processando"], ["error", "Com erro"]] as const;
const FORMATOS = [["xlsx", "Excel"], ["csv", "CSV"], ["ofx", "OFX"], ["qif", "QIF"]] as const;
const POR_PAGINA = 20;

export default function HistoricoPage() {
  const { sub, isAdmin } = useAuth();
  const { data, carregando, recarregar } = useApi<{ conversions: Conv[] }>("/api/conversions");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("todos");
  const [banco, setBanco] = useState("todos");
  const [sel, setSel] = useState<string[]>([]);
  const [pagina, setPagina] = useState(1);
  const [confirmar, setConfirmar] = useState(false);
  const [formato, setFormato] = useState("xlsx");
  const [msg, setMsg] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const lista = data?.conversions || [];
  const limites = (sub?.limits || {}) as { exports?: string[]; batch?: boolean };
  const pro = isAdmin || limites.batch === true;
  const exportaveis = isAdmin ? ["csv", "xlsx", "ofx", "qif"] : limites.exports || ["csv"];
  const bancos = useMemo(() => [...new Set(lista.map((c) => c.bank || "Não identificado"))].sort(), [lista]);

  const filtrada = lista.filter((c) => {
    if (status !== "todos" && c.status !== status) return false;
    if (banco !== "todos" && (c.bank || "Não identificado") !== banco) return false;
    const t = q.trim().toLowerCase();
    return !t || c.file_name.toLowerCase().includes(t) || (c.bank || "").toLowerCase().includes(t);
  });
  const paginas = Math.max(1, Math.ceil(filtrada.length / POR_PAGINA));
  const pg = Math.min(pagina, paginas);
  const visiveis = filtrada.slice((pg - 1) * POR_PAGINA, pg * POR_PAGINA);
  const selConcluidas = sel.filter((id) => lista.find((c) => c.id === id)?.status === "done");
  const todosMarcados = visiveis.length > 0 && visiveis.every((c) => sel.includes(c.id));

  const alternar = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const alternarTodos = () => setSel((s) => (todosMarcados ? s.filter((id) => !visiveis.some((c) => c.id === id)) : [...new Set([...s, ...visiveis.map((c) => c.id)])]));

  async function excluir() {
    setOcupado(true);
    for (const id of sel) await authFetch(`/api/conversions?id=${id}`, { method: "DELETE" });
    setOcupado(false); setConfirmar(false); setMsg(`${sel.length} conversão(ões) excluída(s).`); setSel([]);
    invalidar("/api/"); recarregar();
  }
  async function mesclar() {
    if (!exportaveis.includes(formato)) { setMsg(`${formato.toUpperCase()} não está no seu plano.`); return; }
    setOcupado(true); setMsg(null);
    const erro = await baixar(`/api/export?ids=${selConcluidas.join(",")}&format=${formato}`, `extratos-mesclados.${formato}`);
    setOcupado(false);
    setMsg(erro || `Arquivo com ${selConcluidas.length} extratos mesclados baixado.`);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Histórico" description="Todas as conversões da conta. Marque várias para mesclar num arquivo só ou excluir." action={<Link href="/dashboard/nova-conversao" className={botao.laranja}><FilePlus2 className="size-4" /> Nova conversão</Link>} />

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8a8073]" />
          <input className={`${campo} pl-9`} placeholder="Buscar por arquivo ou banco" value={q} onChange={(e) => { setQ(e.target.value); setPagina(1); }} aria-label="Buscar" />
        </label>
        <select className={`${campo} lg:w-52`} value={banco} onChange={(e) => { setBanco(e.target.value); setPagina(1); }} aria-label="Banco">
          <option value="todos">Todos os bancos</option>
          {bancos.map((b) => <option key={b}>{b}</option>)}
        </select>
        <div role="tablist" aria-label="Situação" className="flex flex-wrap gap-1">
          {STATUS.map(([id, l]) => <button key={id} role="tab" aria-selected={status === id} onClick={() => { setStatus(id); setPagina(1); }} className={`h-9 rounded-full px-3.5 text-[13.5px] font-semibold ${status === id ? "bg-[#101010] text-white" : "border border-[#d9cfc3] hover:bg-[#f1e6d8]"}`}>{l}</button>)}
        </div>
      </div>

      {msg && <p role="status" className="flex items-center justify-between rounded-xl border border-[#e6dccf] bg-[#fffdf9] px-4 py-3 text-[14px]">{msg}<button onClick={() => setMsg(null)} aria-label="Fechar aviso"><X className="size-4" /></button></p>}

      {sel.length > 0 && (
        <div className="sticky top-[72px] z-20 flex flex-col gap-3 rounded-[22px] bg-[#101010] p-3 pl-5 text-white sm:flex-row sm:items-center">
          <p className="text-[14px] font-semibold">{sel.length} selecionada(s)</p>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            {confirmar ? (
              <>
                <span className="text-[13.5px] text-white/80">Excluir com os lançamentos?</span>
                <button onClick={excluir} disabled={ocupado} className="h-9 rounded-full bg-[#c8283a] px-4 text-[13.5px] font-semibold">{ocupado ? "Excluindo…" : "Sim, excluir"}</button>
                <button onClick={() => setConfirmar(false)} className="h-9 rounded-full border border-white/30 px-4 text-[13.5px] font-semibold">Cancelar</button>
              </>
            ) : (
              <>
                {selConcluidas.length >= 2 && (pro ? (
                  <>
                    <select value={formato} onChange={(e) => setFormato(e.target.value)} aria-label="Formato" className="h-9 rounded-full border border-white/30 bg-[#101010] px-3 text-[13.5px]">
                      {FORMATOS.map(([f, l]) => <option key={f} value={f} disabled={!exportaveis.includes(f)}>{l}</option>)}
                    </select>
                    <button onClick={mesclar} disabled={ocupado} className="inline-flex h-9 items-center gap-2 rounded-full bg-[#ff4f01] px-4 text-[13.5px] font-semibold text-[#101010]"><Combine className="size-4" /> Mesclar {selConcluidas.length} e baixar</button>
                  </>
                ) : <Link href="/dashboard/assinatura" className="h-9 rounded-full border border-white/30 px-4 text-[13.5px] font-semibold leading-9">Mesclar é do plano Pro</Link>)}
                <button onClick={() => setConfirmar(true)} className="inline-flex h-9 items-center gap-2 rounded-full border border-white/30 px-4 text-[13.5px] font-semibold hover:bg-white/10"><Trash2 className="size-4" /> Excluir</button>
                <button onClick={() => setSel([])} aria-label="Limpar seleção" className="grid size-9 place-items-center rounded-full hover:bg-white/10"><X className="size-4" /></button>
              </>
            )}
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        {carregando && !data ? <Carregando /> : filtrada.length === 0 ? (
          <Vazio titulo={lista.length ? "Nada com esses filtros" : "Nenhuma conversão ainda"} texto={lista.length ? "Mude a busca ou a situação." : "Envie um extrato para começar."} acao={!lista.length && <Link href="/dashboard/nova-conversao" className={botao.laranja}>Enviar extrato</Link>} />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-[14px]">
                <thead className="border-b border-[#e6dccf] bg-[#f8eee2] text-left text-[12px] font-bold uppercase tracking-[0.06em] text-[#5b5b63]">
                  <tr>
                    <th className="w-10 px-4 py-3"><input type="checkbox" checked={todosMarcados} onChange={alternarTodos} aria-label="Marcar todos desta página" className="size-4 accent-[#ff4f01]" /></th>
                    <th className="px-3 py-3">Arquivo</th><th className="px-3 py-3">Banco</th><th className="px-3 py-3">Período</th>
                    <th className="px-3 py-3 text-right">Lanç.</th><th className="px-3 py-3 text-right">Resultado</th><th className="px-3 py-3">Situação</th><th className="px-3 py-3">Enviada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efe5d8]">
                  {visiveis.map((c) => (
                    <tr key={c.id} className={sel.includes(c.id) ? "bg-[#ff4f01]/[0.06]" : "hover:bg-[#f8eee2]"}>
                      <td className="px-4 py-3"><input type="checkbox" checked={sel.includes(c.id)} onChange={() => alternar(c.id)} aria-label={`Marcar ${c.file_name}`} className="size-4 accent-[#ff4f01]" /></td>
                      <td className="max-w-[260px] px-3 py-3"><Link href={`/dashboard/resultado?id=${c.id}`} className="block truncate font-semibold hover:text-[#c2410c]">{c.file_name}</Link><span className="text-[12px] uppercase text-[#8a8073]">{c.file_type} · {c.pages} pág.</span></td>
                      <td className="px-3 py-3 text-[#3a3a40]">{c.bank || "Não identificado"}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-[#5b5b63]">{c.period_start ? `${dataBr(c.period_start)} a ${dataBr(c.period_end)}` : "Sem datas"}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{c.tx_count}</td>
                      <td className={`whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums ${c.total_credit - c.total_debit >= 0 ? "text-[#0f7b55]" : "text-[#c8283a]"}`}>{c.status === "done" ? brl(c.total_credit - c.total_debit) : ""}</td>
                      <td className="px-3 py-3" title={c.error || undefined}><StatusBadge status={c.status} /></td>
                      <td className="whitespace-nowrap px-3 py-3 text-[#5b5b63]">{quando(c.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-[#efe5d8] md:hidden">
              {visiveis.map((c) => (
                <li key={c.id} className="flex items-start gap-3 px-4 py-3">
                  <input type="checkbox" checked={sel.includes(c.id)} onChange={() => alternar(c.id)} aria-label={`Marcar ${c.file_name}`} className="mt-1 size-4 accent-[#ff4f01]" />
                  <Link href={`/dashboard/resultado?id=${c.id}`} className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold">{c.file_name}</p>
                    <p className="text-[12.5px] text-[#5b5b63]">{c.bank || "Não identificado"} · {c.tx_count} lanç. · {quando(c.created_at)}</p>
                  </Link>
                  <StatusBadge status={c.status} />
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-[#e6dccf] px-4 py-3 text-[13px] text-[#5b5b63]">
              <span>{filtrada.length} conversão(ões)</span>
              {paginas > 1 && (
                <div className="flex items-center gap-1">
                  <button className={botao.fantasma} disabled={pg === 1} onClick={() => setPagina(pg - 1)}>Anterior</button>
                  <span className="tabular-nums">{pg} de {paginas}</span>
                  <button className={botao.fantasma} disabled={pg === paginas} onClick={() => setPagina(pg + 1)}>Próxima</button>
                </div>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
