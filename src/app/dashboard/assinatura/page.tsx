"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth, authFetch } from "@/contexts/auth-context";
import { PlanCards, CycleToggle, FALLBACK_PLANS, type Plan } from "@/components/plan-cards";
import { PlanComparison } from "@/components/plan-comparison";
import { pedirAceite } from "@/lib/aceite";
import { MeusDados } from "@/components/meus-dados";
import { supabase } from "@/lib/supabase";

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
    if (slug === "inicial" || !(await pedirAceite(cycle === "year" ? "anual" : "mensal"))) return;
    setBusy(slug);
    try {
      const r = await authFetch("/api/checkout", { method: "POST", body: JSON.stringify({ slug, cycle, aceite: true }) });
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
          <h1 className="font-display text-[28px] font-semibold tracking-[-0.6px] sm:text-[32px]">Planos e cobrança</h1>
          <p className="mt-1 text-[15px] text-[#5b5b63]">
            {isAdmin ? "Conta de administrador, com acesso Enterprise completo." : sub?.trial_active ? "Você está no teste gratuito com acesso ao nível Pro." : `Plano atual: ${(sub?.plan as { name?: string })?.name || "Inicial"}.`}
          </p>
        </div>
        {isPaid && (
          <button onClick={openPortal} disabled={portalLoading} className="rounded-full border border-[#101010] px-6 py-3 text-[14px] font-semibold text-[#101010] hover:bg-[#f6eadb]">
            {portalLoading ? "Abrindo…" : "Gerenciar assinatura"}
          </button>
        )}
      </div>

      {notice && <div className="mt-5 rounded-xl border border-[#c2410c]/30 bg-[#c2410c]/10 px-4 py-3 text-sm text-[#c2410c]">{notice}</div>}
      {refundUntil && new Date(refundUntil) > new Date() && (
        <div className="mt-5 rounded-xl border border-[#0f7b55]/25 bg-[#0f7b55]/10 px-4 py-3 text-sm text-[#0f7b55]">
          Garantia de reembolso ativa até {new Date(refundUntil).toLocaleDateString("pt-BR")}.
        </div>
      )}

      <div className="mt-8 flex justify-center"><CycleToggle cycle={cycle} setCycle={setCycle} light /></div>
      <div className="mt-8">
        <PlanCards plans={plans} cycle={cycle} currentSlug={currentSlug} onSelect={subscribe} busy={busy}
          ctaLabel={(p) => (p.slug === "inicial" ? "Grátis" : currentSlug === p.slug ? "Plano atual" : "Assinar")} />
      </div>
      <p className="mt-8 text-center text-[13px] text-[#5b5b63]">Pagamento seguro via Stripe · Garantia de reembolso de 7 dias · Sem cobrança por armazenamento.</p>

      <MeusDados token={async () => (await supabase.auth.getSession()).data.session?.access_token} />

      {/* comparativo profissional */}
      <PlanComparison />

      {/* FAQ */}
      <div className="mx-auto mt-20 max-w-3xl">
        <h2 className="mb-6 text-center text-[26px] font-medium tracking-[-0.3px]">Perguntas frequentes</h2>
        <div className="space-y-3">
          {[
            { q: "O que conta como uma “página”?", a: "Cada página do PDF do extrato processada. Um extrato de 3 páginas consome 3 páginas do seu limite mensal." },
            { q: "Posso trocar de plano quando quiser?", a: "Sim. Faça upgrade ou downgrade a qualquer momento pelo portal de cobrança; o valor é ajustado de forma proporcional." },
            { q: "Como funciona a garantia?", a: "Você tem 7 dias de garantia de reembolso após a primeira cobrança, sem burocracia." },
            { q: "Meus extratos ficam armazenados?", a: "As transações extraídas ficam disponíveis conforme o histórico do seu plano. Você pode exportar e excluir quando quiser." },
            { q: "A API está em quais planos?", a: "A API de integração está disponível a partir do plano Pro; webhooks e API ampliada no Enterprise." },
          ].map((f) => (
            <details key={f.q} className="group rounded-xl border border-[#e6dccf] bg-[#fffdf9] px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-medium text-[#101010]">
                {f.q}
                <span className="ml-4 text-[#8a939b] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5b5b63]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AssinaturaPage() {
  return (
    <Suspense fallback={<div className="grid place-items-center py-20"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#c2410c] border-t-transparent" /></div>}>
      <AssinaturaInner />
    </Suspense>
  );
}
