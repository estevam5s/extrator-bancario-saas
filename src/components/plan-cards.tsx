"use client";

export type Plan = {
  slug: string; name: string; description?: string;
  price_month: number; price_year: number; features: string[]; highlighted: boolean;
};

export const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

export const FALLBACK_PLANS: Plan[] = [
  { slug: "inicial", name: "Inicial", description: "Testar / uso pessoal", price_month: 0, price_year: 0, highlighted: false,
    features: ["10 páginas/mês", "5 conversões/mês", "Entrada PDF, CSV, OFX", "Exportar CSV", "Histórico de 30 dias"] },
  { slug: "starter", name: "Starter", description: "Autônomo / MEI", price_month: 2900, price_year: 27800, highlighted: false,
    features: ["150 páginas/mês", "Conversões ilimitadas", "Exportar CSV + Excel", "Categorização automática", "Histórico de 12 meses"] },
  { slug: "pro", name: "Pro", description: "Contador / PME", price_month: 7900, price_year: 75800, highlighted: true,
    features: ["800 páginas/mês", "Excel, OFX e QIF", "Conversão em lote", "Regras de categorização", "API de integração", "3 usuários"] },
  { slug: "enterprise", name: "Enterprise", description: "Escritório de contabilidade", price_month: 24900, price_year: 239000, highlighted: false,
    features: ["Páginas ilimitadas", "Usuários ilimitados", "White-label", "SSO e auditoria", "API ampliada", "Gerente dedicado"] },
];

export function CycleToggle({ cycle, setCycle, light }: { cycle: "month" | "year"; setCycle: (c: "month" | "year") => void; light?: boolean }) {
  const base = light ? "border-[#e6dccf] bg-[#fffdf9]" : "border-white/12 bg-[#16181a]";
  const activeCls = "bg-[#c2410c] text-white";
  const idle = light ? "text-[#5b5b63]" : "text-white/72";
  return (
    <div className={`inline-flex items-center gap-1 rounded-full border p-1 ${base}`}>
      <button onClick={() => setCycle("month")} className={`rounded-full px-5 py-1.5 text-sm font-medium ${cycle === "month" ? activeCls : idle}`}>Mensal</button>
      <button onClick={() => setCycle("year")} className={`flex items-center gap-1.5 rounded-full px-5 py-1.5 text-sm font-medium ${cycle === "year" ? activeCls : idle}`}>
        Anual <span className="rounded-full bg-[#c2410c]/20 px-1.5 py-0.5 text-[10px] text-[#c2410c]">−20%</span>
      </button>
    </div>
  );
}

export function PlanCards({
  plans, cycle, currentSlug, onSelect, busy, ctaLabel,
}: {
  plans: Plan[]; cycle: "month" | "year"; currentSlug?: string;
  onSelect: (slug: string) => void; busy?: string | null; ctaLabel?: (p: Plan) => string;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {plans.map((p) => {
        const price = cycle === "year" ? p.price_year : p.price_month;
        const isCurrent = currentSlug === p.slug;
        const free = p.slug === "inicial";
        const featured = p.highlighted;
        return (
          <div key={p.slug} className={`relative flex flex-col rounded-[22px] p-8 ${featured ? "bg-[#c2410c] text-white" : "bg-[#16181a] text-white"}`}>
            {featured && <span className="absolute -top-3 left-8 rounded-full bg-[#fffdf9] px-3 py-1 text-[11px] font-semibold text-[#c2410c]">Mais popular</span>}
            <h3 className="text-[20px] font-medium">{p.name}</h3>
            {p.description && <p className={`mt-1 text-[13px] ${featured ? "text-white/80" : "text-white/60"}`}>{p.description}</p>}
            <div className="mt-5 flex items-end gap-1">
              <span className="text-[40px] font-medium leading-none tracking-[-0.4px]">{free ? "R$ 0" : brl(cycle === "year" ? Math.round(price / 12) : price)}</span>
              {!free && <span className={`mb-1 text-sm ${featured ? "text-white/70" : "text-white/50"}`}>/mês</span>}
            </div>
            {!free && cycle === "year" && <p className={`mt-1 text-[12px] ${featured ? "text-white/70" : "text-white/50"}`}>{brl(price)} cobrado anualmente</p>}
            {free && <p className={`mt-1 text-[12px] ${featured ? "text-white/70" : "text-white/50"}`}>7 dias grátis no nível Pro</p>}
            <button
              onClick={() => onSelect(p.slug)}
              disabled={isCurrent || busy === p.slug}
              className={`mt-6 w-full rounded-full px-6 py-3 text-[14px] font-semibold transition disabled:cursor-not-allowed ${
                isCurrent ? "bg-white/15 text-white/60" : featured ? "bg-[#fffdf9] text-[#101010] hover:bg-white/90" : "bg-[#fffdf9] text-[#101010] hover:bg-white/90"
              }`}
            >
              {busy === p.slug ? "Aguarde…" : isCurrent ? "Plano atual" : ctaLabel ? ctaLabel(p) : free ? "Começar grátis" : "Assinar"}
            </button>
            <ul className="mt-7 flex-1 space-y-3 text-[14px]">
              {p.features.map((f, i) => (
                <li key={i} className={`flex gap-2.5 ${featured ? "text-white/90" : "text-white/72"}`}>
                  <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="none"><path d="M5 10.5l3 3 7-7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
