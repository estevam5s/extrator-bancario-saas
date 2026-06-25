"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, authFetch } from "@/contexts/auth-context";

type Totals = { users: number; paid: number; events: number; conversions: number; transactions: number };
type UserRow = { id: string; email: string; full_name: string | null; plan_slug: string | null; created_at: string; subscription: { plan_slug?: string; status?: string } | null };

export default function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();
  const [totals, setTotals] = useState<Totals | null>(null);
  const [byPlan, setByPlan] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<UserRow[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => { if (!loading && !isAdmin) router.replace("/dashboard"); }, [loading, isAdmin, router]);
  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      authFetch("/api/admin?view=overview").then((r) => r.json()),
      authFetch("/api/admin?view=users").then((r) => r.json()),
    ]).then(([ov, us]) => { setTotals(ov.totals); setByPlan(ov.byPlan || {}); setUsers(us.users || []); }).finally(() => setBusy(false));
  }, [isAdmin]);

  if (loading || !isAdmin) return <div className="grid place-items-center py-20"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#494fdf] border-t-transparent" /></div>;

  const cards = [
    { label: "Usuários", value: totals?.users },
    { label: "Assinantes pagos", value: totals?.paid },
    { label: "Conversões", value: totals?.conversions },
    { label: "Transações", value: totals?.transactions },
  ];

  return (
    <div>
      <h1 className="text-[32px] font-medium tracking-[-0.32px]">Painel administrativo</h1>
      <p className="mt-1 text-[15px] text-[#505a63]">Visão geral do BankFlow.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-[20px] border border-[#e2e2e7] bg-white p-6">
            <p className="text-[13px] text-[#505a63]">{c.label}</p>
            <p className="mt-2 text-[28px] font-medium text-[#191c1f]">{busy ? "—" : (c.value ?? 0)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-[20px] border border-[#e2e2e7] bg-white p-6">
        <h2 className="text-[16px] font-medium">Assinantes por plano</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {Object.keys(byPlan).length === 0 && <span className="text-[14px] text-[#505a63]">Nenhum assinante pago ainda.</span>}
          {Object.entries(byPlan).map(([slug, n]) => (
            <span key={slug} className="rounded-full bg-[#494fdf]/10 px-3 py-1.5 text-[14px] capitalize text-[#494fdf]">{slug}: <strong>{n}</strong></span>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[20px] border border-[#e2e2e7] bg-white">
        <div className="border-b border-[#e2e2e7] px-6 py-4"><h2 className="text-[16px] font-medium">Usuários ({users.length})</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead className="bg-[#f4f4f4] text-left text-[12px] uppercase tracking-wide text-[#505a63]">
              <tr><th className="px-5 py-3 font-medium">E-mail</th><th className="px-5 py-3 font-medium">Plano</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Criado</th></tr>
            </thead>
            <tbody className="divide-y divide-[#e2e2e7]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 text-[#191c1f]">{u.email}</td>
                  <td className="px-5 py-3 capitalize text-[#505a63]">{u.subscription?.plan_slug || u.plan_slug || "inicial"}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[12px] ${u.subscription?.status === "active" ? "bg-[#00a87e]/12 text-[#00a87e]" : u.subscription?.status === "trialing" ? "bg-[#494fdf]/12 text-[#494fdf]" : "bg-[#f4f4f4] text-[#505a63]"}`}>
                      {u.subscription?.status || "—"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[#505a63]">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
              {!busy && users.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-[#505a63]">Nenhum usuário.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
