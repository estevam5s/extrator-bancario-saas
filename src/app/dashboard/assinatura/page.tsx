"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth, authFetch } from "@/contexts/auth-context";
import { PlanCards, CycleToggle, FALLBACK_PLANS, type Plan } from "@/components/plan-cards";

function AssinaturaInner() {
  const { sub, reload } = useAuth();
  const params = useSearchParams();
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS);
  const [cycle, setCycle] = useState<"month" | "year">("month");
  const [busy, setBusy] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    authFetch("/api/plans").then((r) => r.json()).then((d) => { if (d.plans?.length) setPlans(d.plans); }).catch(() => {});
    if (params.get("success")) { setNotice("Assinatura confirmada! Obrigado."); reload(); }
    if (params.get("canceled")) setNotice("Checkout cancelado.");
  }, [params, reload]);

  async function subscribe(slug: string) {
    if (slug === "inicial") return;
    setBusy(slug);
    try {
      const r = await authFetch("/api/checkout", { method: "POST", body: JSON.stringify({ slug, cycle }) });
      const d = await r.json();
      if (d.url) window.location.href = d.url;
      else { setNotice(d.error || "Erro ao iniciar checkout."); setBusy(null); }
    } catch { setNotice("Falha de conexão."); setBusy(null); }
  }

  async function openPortal() {
    setPortalLoading(true);
    try {
      const r = await authFetch("/api/portal", { method: "POST" });
      const d = await r.json();
      if (d.url) window.location.href = d.url;
      else setNotice(d.error || "Abra uma assinatura primeiro.");
    } catch { setNotice("Falha de conexão."); } finally { setPortalLoading(false); }
  }

  const isAdmin = sub?.is_admin;
  const currentSlug = isAdmin ? "enterprise" : ((sub?.plan as { slug?: string })?.slug || (sub?.subscription as { plan_slug?: string })?.plan_slug || "inicial");
  const status = (sub?.subscription as { status?: string })?.status;
  const isPaid = !isAdmin && currentSlug !== "inicial" && status && ["active", "trialing"].includes(status);
  const refundUntil = (sub?.subscription as { refund_eligible_until?: string })?.refund_eligible_until;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-medium tracking-[-0.32px]">Planos e cobrança</h1>
          <p className="mt-1 text-[15px] text-[#505a63]">
            {isAdmin ? "Conta de administrador — acesso Enterprise completo." : sub?.trial_active ? "Você está no teste gratuito com acesso ao nível Pro." : `Plano atual: ${(sub?.plan as { name?: string })?.name || "Inicial"}.`}
          </p>
        </div>
        {isPaid && (
          <button onClick={openPortal} disabled={portalLoading} className="rounded-full border border-[#191c1f] px-6 py-3 text-[14px] font-semibold text-[#191c1f] hover:bg-[#f4f4f4]">
            {portalLoading ? "Abrindo…" : "Gerenciar assinatura"}
          </button>
        )}
      </div>

      {notice && <div className="mt-5 rounded-xl border border-[#494fdf]/30 bg-[#494fdf]/10 px-4 py-3 text-sm text-[#494fdf]">{notice}</div>}
      {refundUntil && new Date(refundUntil) > new Date() && (
        <div className="mt-5 rounded-xl border border-[#00a87e]/25 bg-[#00a87e]/10 px-4 py-3 text-sm text-[#00a87e]">
          Garantia de reembolso ativa até {new Date(refundUntil).toLocaleDateString("pt-BR")}.
        </div>
      )}

      <div className="mt-8 flex justify-center"><CycleToggle cycle={cycle} setCycle={setCycle} light /></div>
      <div className="mt-8">
        <PlanCards plans={plans} cycle={cycle} currentSlug={currentSlug} onSelect={subscribe} busy={busy}
          ctaLabel={(p) => (p.slug === "inicial" ? "Grátis" : currentSlug === p.slug ? "Plano atual" : "Assinar")} />
      </div>
      <p className="mt-8 text-center text-[13px] text-[#505a63]">Pagamento seguro via Stripe · Garantia de reembolso de 7 dias · Sem cobrança por armazenamento.</p>
    </div>
  );
}

export default function AssinaturaPage() {
  return (
    <Suspense fallback={<div className="grid place-items-center py-20"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#494fdf] border-t-transparent" /></div>}>
      <AssinaturaInner />
    </Suspense>
  );
}
