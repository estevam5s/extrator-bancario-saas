"use client";

import { Check, Minus } from "lucide-react";

// Comparativo profissional dos planos — matriz de recursos por plano.
// Alinhado 1:1 com os limits de app_plans (pages_month, conversions_month, etc.).
type Cell = string | boolean;
const PLANS = ["Inicial", "Starter", "Pro", "Enterprise"] as const;

const GROUPS: { group: string; rows: { label: string; values: [Cell, Cell, Cell, Cell] }[] }[] = [
  {
    group: "Uso e limites",
    rows: [
      { label: "Páginas por mês", values: ["10", "150", "800", "Ilimitado"] },
      { label: "Conversões por mês", values: ["5", "Ilimitado", "Ilimitado", "Ilimitado"] },
      { label: "Usuários", values: ["1", "1", "3", "Ilimitado"] },
      { label: "Histórico", values: ["30 dias", "12 meses", "Ilimitado", "Ilimitado"] },
    ],
  },
  {
    group: "Entrada e saída",
    rows: [
      { label: "Entrada PDF", values: [true, true, true, true] },
      { label: "Entrada CSV / OFX", values: [true, true, true, true] },
      { label: "Entrada por imagem (escaneado)", values: [false, false, true, true] },
      { label: "Exportar CSV", values: [true, true, true, true] },
      { label: "Exportar Excel (XLSX)", values: [false, true, true, true] },
      { label: "Exportar OFX e QIF", values: [false, false, true, true] },
    ],
  },
  {
    group: "Inteligência",
    rows: [
      { label: "Data, descrição e valor", values: [true, true, true, true] },
      { label: "Detecção de saldo e tipo", values: [false, true, true, true] },
      { label: "Categorização automática", values: [true, true, true, true] },
      { label: "Regras de categorização", values: [false, false, true, true] },
      { label: "Mesclar extratos", values: [false, false, true, true] },
      { label: "Conversão em lote", values: [false, false, true, true] },
    ],
  },
  {
    group: "Integração e empresa",
    rows: [
      { label: "API de integração", values: [false, false, true, true] },
      { label: "Webhooks e API ampliada", values: [false, false, false, true] },
      { label: "Marca própria (white-label)", values: [false, false, false, true] },
      { label: "SSO e auditoria", values: [false, false, false, true] },
      { label: "Retenção configurável", values: [false, false, false, true] },
      { label: "Gerente dedicado (SLA)", values: [false, false, false, true] },
    ],
  },
];

function CellView({ v, featured }: { v: Cell; featured?: boolean }) {
  if (v === true) return <Check className={`mx-auto size-[18px] ${featured ? "text-[#c2410c]" : "text-[#0f7b55]"}`} strokeWidth={2.5} />;
  if (v === false) return <Minus className="mx-auto size-[18px] text-[#c3c9ce]" />;
  return <span className={`text-[13px] font-medium ${featured ? "text-[#c2410c]" : "text-[#101010]"}`}>{v}</span>;
}

export function PlanComparison() {
  return (
    <div className="mt-20">
      <div className="mb-8 text-center">
        <h2 className="text-[26px] font-medium tracking-[-0.3px]">Compare os planos em detalhe</h2>
        <p className="mt-1 text-[15px] text-[#5b5b63]">Tudo que cada plano libera, lado a lado.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e6dccf]">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#e6dccf] bg-[#f8eee2]">
              <th className="w-[34%] px-5 py-4 text-[13px] font-semibold text-[#5b5b63]">Recursos</th>
              {PLANS.map((p) => (
                <th key={p} className={`px-4 py-4 text-center text-[14px] font-semibold ${p === "Pro" ? "text-[#c2410c]" : "text-[#101010]"}`}>
                  {p}
                  {p === "Pro" && <span className="ml-1.5 rounded-full bg-[#c2410c]/12 px-2 py-0.5 text-[10px] font-bold text-[#c2410c]">Popular</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map((g) => (
              <>
                <tr key={g.group} className="bg-[#f6eadb]">
                  <td colSpan={5} className="px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-[#8a939b]">{g.group}</td>
                </tr>
                {g.rows.map((r) => (
                  <tr key={r.label} className="border-b border-[#efe5d8] last:border-0">
                    <td className="px-5 py-3 text-[14px] text-[#26292c]">{r.label}</td>
                    {r.values.map((v, i) => (
                      <td key={i} className={`px-4 py-3 text-center ${i === 2 ? "bg-[#c2410c]/[0.03]" : ""}`}>
                        <CellView v={v} featured={i === 2} />
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
