"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth, authFetch } from "@/contexts/auth-context";

type Stats = {
  total_conversions: number; done: number; transactions: number;
  pages_used: number; pages_limit: number; conversions_month: number; conversions_limit: number; plan_name: string;
};

const lim = (n: number) => (n === -1 ? "∞" : n);

export default function DashboardHome() {
  const { user } = useAuth();
  const [s, setS] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<{ id: string; file_name: string; status: string; tx_count: number; bank: string | null; created_at: string }[]>([]);

  useEffect(() => {
    authFetch("/api/dashboard").then((r) => r.json()).then(setS).catch(() => {});
    authFetch("/api/conversions").then((r) => r.json()).then((d) => setRecent((d.conversions || []).slice(0, 5))).catch(() => {});
  }, []);

  const name = (user?.email || "").split("@")[0];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-medium tracking-[-0.32px]">Olá, {name} 👋</h1>
          <p className="mt-1 text-[15px] text-[#505a63]">Converta extratos bancários em planilhas organizadas.</p>
        </div>
        <Link href="/dashboard/nova-conversao" className="rounded-full bg-[#494fdf] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#3a40c4]">
          + Nova conversão
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Conversões totais", value: s?.total_conversions ?? "—" },
          { label: "Transações extraídas", value: s?.transactions ?? "—" },
          { label: "Páginas no mês", value: s ? `${s.pages_used} / ${lim(s.pages_limit)}` : "—" },
          { label: "Plano atual", value: s?.plan_name ?? "—" },
        ].map((c) => (
          <div key={c.label} className="rounded-[20px] border border-[#e2e2e7] bg-white p-6">
            <p className="text-[13px] text-[#505a63]">{c.label}</p>
            <p className="mt-2 text-[28px] font-medium tracking-[-0.3px] text-[#191c1f]">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Link href="/dashboard/nova-conversao" className="group flex flex-col justify-between rounded-[20px] bg-black p-8 text-white lg:col-span-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-[12px] text-white/80">Conversão inteligente</span>
            <h2 className="mt-5 text-[28px] font-medium tracking-[-0.3px]">Envie um extrato e receba uma planilha</h2>
            <p className="mt-2 max-w-md text-[15px] text-white/72">PDF, CSV ou OFX dos principais bancos brasileiros. Exporte para Excel, CSV, OFX e QIF.</p>
          </div>
          <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-semibold text-black transition group-hover:bg-white/90">
            Converter agora →
          </span>
        </Link>

        <div className="rounded-[20px] border border-[#e2e2e7] bg-white p-6">
          <h3 className="text-[18px] font-medium">Uso do plano</h3>
          {s && (
            <div className="mt-4 space-y-4">
              <Usage label="Conversões no mês" used={s.conversions_month} limit={s.conversions_limit} />
              <Usage label="Páginas no mês" used={s.pages_used} limit={s.pages_limit} />
            </div>
          )}
          <Link href="/dashboard/assinatura" className="mt-6 block rounded-full border border-[#191c1f] py-2.5 text-center text-[14px] font-semibold text-[#191c1f] hover:bg-[#f4f4f4]">
            Ver planos
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-[20px] border border-[#e2e2e7] bg-white">
        <div className="flex items-center justify-between border-b border-[#e2e2e7] px-6 py-4">
          <h3 className="text-[18px] font-medium">Conversões recentes</h3>
          <Link href="/dashboard/historico" className="text-[14px] font-medium text-[#494fdf]">Ver tudo</Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-6 py-10 text-center text-[14px] text-[#505a63]">Nenhuma conversão ainda. Comece enviando um extrato.</p>
        ) : (
          <ul className="divide-y divide-[#e2e2e7]">
            {recent.map((c) => (
              <li key={c.id}>
                <Link href={`/dashboard/resultado?id=${c.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-[#f4f4f4]">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium text-[#191c1f]">{c.file_name}</p>
                    <p className="text-[13px] text-[#505a63]">{c.bank || "Extrato"} · {c.tx_count} transações</p>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Usage({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = limit === -1 ? 8 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-[13px]">
        <span className="text-[#505a63]">{label}</span>
        <span className="font-medium text-[#191c1f]">{used} / {limit === -1 ? "∞" : limit}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#f4f4f4]">
        <div className="h-full rounded-full bg-[#494fdf]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    done: ["Concluído", "bg-[#00a87e]/12 text-[#00a87e]"],
    processing: ["Processando", "bg-[#ec7e00]/12 text-[#ec7e00]"],
    error: ["Erro", "bg-[#e23b4a]/12 text-[#e23b4a]"],
  };
  const [label, cls] = map[status] || [status, "bg-[#f4f4f4] text-[#505a63]"];
  return <span className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium ${cls}`}>{label}</span>;
}
