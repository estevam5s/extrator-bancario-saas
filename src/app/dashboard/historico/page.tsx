"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authFetch } from "@/contexts/auth-context";
import { StatusBadge } from "../page";

type Conv = { id: string; file_name: string; bank: string | null; file_type: string; status: string; tx_count: number; pages: number; created_at: string };

export default function HistoricoPage() {
  const [list, setList] = useState<Conv[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const load = () => authFetch("/api/conversions").then((r) => r.json()).then((d) => { setList(d.conversions || []); setLoading(false); });
  useEffect(() => { load(); }, []);

  async function remove(id: string) {
    if (!confirm("Excluir esta conversão e suas transações?")) return;
    await authFetch(`/api/conversions?id=${id}`, { method: "DELETE" });
    load();
  }

  const filtered = list.filter((c) => c.file_name.toLowerCase().includes(q.toLowerCase()) || (c.bank || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-medium tracking-[-0.32px]">Histórico</h1>
          <p className="mt-1 text-[15px] text-[#505a63]">Todas as suas conversões.</p>
        </div>
        <Link href="/dashboard/nova-conversao" className="rounded-full bg-[#494fdf] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#3a40c4]">+ Nova conversão</Link>
      </div>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por arquivo ou banco…" className="field-inp mt-6 max-w-sm" />

      <div className="mt-5 overflow-hidden rounded-[20px] border border-[#e2e2e7] bg-white">
        {loading ? (
          <div className="grid place-items-center py-16"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#494fdf] border-t-transparent" /></div>
        ) : filtered.length === 0 ? (
          <p className="px-6 py-12 text-center text-[14px] text-[#505a63]">Nenhuma conversão encontrada.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead className="bg-[#f4f4f4] text-left text-[12px] uppercase tracking-wide text-[#505a63]">
                <tr>
                  <th className="px-5 py-3 font-medium">Arquivo</th>
                  <th className="px-5 py-3 font-medium">Banco</th>
                  <th className="px-5 py-3 font-medium">Transações</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Data</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e2e7]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#f4f4f4]">
                    <td className="px-5 py-3"><Link href={`/dashboard/resultado?id=${c.id}`} className="font-medium text-[#191c1f] hover:text-[#494fdf]">{c.file_name}</Link></td>
                    <td className="px-5 py-3 text-[#505a63]">{c.bank || "—"}</td>
                    <td className="px-5 py-3 text-[#505a63]">{c.tx_count}</td>
                    <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                    <td className="whitespace-nowrap px-5 py-3 text-[#505a63]">{new Date(c.created_at).toLocaleDateString("pt-BR")}</td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => remove(c.id)} className="text-[13px] font-medium text-[#505a63] hover:text-[#e23b4a]">Excluir</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
