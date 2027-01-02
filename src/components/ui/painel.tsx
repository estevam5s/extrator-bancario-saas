// Peças do painel no sistema visual do site (creme, tinta, laranja).
// Mesma estrutura do layout de referência (Card/Badge/Progress/Avatar), sem shadcn instalado.
import type { ComponentType, ReactNode } from "react"

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")

export function Card({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return <section id={id} className={cx("rounded-[22px] border border-[#e6dccf] bg-[#fffdf9]", className)}>{children}</section>
}
export function CardHeader({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("flex flex-col gap-1 px-5 pt-5 sm:px-6 sm:pt-6", className)}>{children}</div>
}
export function CardTitle({ className, children }: { className?: string; children: ReactNode }) {
  return <h2 className={cx("font-display text-[17px] font-semibold tracking-[-0.2px] text-[#101010]", className)}>{children}</h2>
}
export function CardDescription({ children }: { children: ReactNode }) {
  return <p className="text-[13.5px] leading-snug text-[#5b5b63]">{children}</p>
}
export function CardContent({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("px-5 pb-5 pt-4 sm:px-6 sm:pb-6", className)}>{children}</div>
}

type Tom = "tinta" | "laranja" | "verde" | "vermelho" | "neutro" | "contorno"
const TONS: Record<Tom, string> = {
  tinta: "bg-[#101010] text-white",
  laranja: "bg-[#ff4f01]/12 text-[#c2410c]",
  verde: "bg-[#0f7b55]/10 text-[#0f7b55]",
  vermelho: "bg-[#c8283a]/10 text-[#c8283a]",
  neutro: "bg-[#f1e6d8] text-[#5b5b63]",
  contorno: "border border-[#d9cfc3] text-[#101010]",
}
export function Badge({ tom = "neutro", children, className }: { tom?: Tom; children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold", TONS[tom], className)}>{children}</span>
}

export function Progress({ value, label, tom = "laranja" }: { value: number; label: string; tom?: "laranja" | "vermelho" | "tinta" }) {
  const cor = tom === "vermelho" ? "bg-[#c8283a]" : tom === "tinta" ? "bg-[#101010]" : "bg-[#ff4f01]"
  const v = Math.max(0, Math.min(100, value))
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full overflow-hidden rounded-full bg-[#f1e6d8]">
      <div className={cx("h-full rounded-full transition-[width] duration-500", cor)} style={{ width: `${v}%` }} />
    </div>
  )
}

export function Avatar({ nome, className }: { nome: string; className?: string }) {
  const ini = nome.replace(/[^a-zA-ZÀ-ÿ0-9 ]/g, " ").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?"
  return <span aria-hidden="true" className={cx("grid size-8 shrink-0 place-items-center rounded-full bg-[#101010] text-[12px] font-bold text-[#fff6ec]", className)}>{ini}</span>
}

export function StatCard({ label, value, hint, icon: Icon, tendencia }: { label: string; value: ReactNode; hint?: ReactNode; icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>; tendencia?: "sobe" | "desce" | null }) {
  return (
    <Card>
      <div className="flex items-center justify-between px-5 pt-5">
        <p className="text-[13.5px] font-medium text-[#5b5b63]">{label}</p>
        <Icon aria-hidden className="size-5 text-[#8a8073]" />
      </div>
      <div className="px-5 pb-5 pt-2">
        <p className="font-display text-[28px] font-semibold leading-tight tracking-[-0.5px] text-[#101010] tabular-nums">{value}</p>
        {hint != null && <p className={cx("mt-0.5 text-[12.5px]", tendencia === "sobe" ? "text-[#0f7b55]" : tendencia === "desce" ? "text-[#c8283a]" : "text-[#5b5b63]")}>{hint}</p>}
      </div>
    </Card>
  )
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.6px] text-[#101010] sm:text-[32px]">{title}</h1>
        {description && <p className="mt-1 text-[15px] text-[#5b5b63]">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  )
}

export function Vazio({ titulo, texto, acao }: { titulo: string; texto?: string; acao?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <p className="font-display text-[17px] font-semibold text-[#101010]">{titulo}</p>
      {texto && <p className="mt-1 max-w-sm text-[14px] text-[#5b5b63]">{texto}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  )
}

export function Carregando() {
  return <div className="grid place-items-center py-16"><div className="size-7 animate-spin rounded-full border-2 border-[#ff4f01] border-t-transparent" /></div>
}

// Dica do gráfico (recharts) no estilo do painel
type Item = { name?: string | number; value?: number | string; color?: string; dataKey?: string | number }
export function ChartTip({ active, payload, label, formato }: { active?: boolean; payload?: Item[]; label?: string | number; formato?: (v: number) => string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-[#101010] bg-[#fffdf9] px-3 py-2 text-[12.5px] shadow-[0_4px_0_0_#101010]">
      {label != null && <p className="mb-1 font-semibold text-[#101010]">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2 text-[#5b5b63]">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold tabular-nums text-[#101010]">{formato ? formato(Number(p.value)) : p.value}</span>
        </p>
      ))}
    </div>
  )
}

export const botao = {
  laranja: "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#ff4f01] px-5 text-[14px] font-semibold text-[#101010] shadow-[0_3px_0_0_#bdb3a7] transition hover:bg-[#ff6a26] active:translate-y-[2px] active:shadow-none disabled:opacity-50",
  tinta: "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#101010] px-5 text-[14px] font-semibold text-white shadow-[0_3px_0_0_#bdb3a7] transition hover:bg-[#2a2a2a] active:translate-y-[2px] active:shadow-none disabled:opacity-50",
  contorno: "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#101010] bg-transparent px-5 text-[14px] font-semibold text-[#101010] transition hover:bg-[#f1e6d8] disabled:opacity-50",
  fantasma: "inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold text-[#101010] transition hover:bg-[#f1e6d8] disabled:opacity-50",
}

export const campo = "h-10 w-full rounded-xl border border-[#d9cfc3] bg-[#fffdf9] px-3 text-[14px] text-[#101010] outline-none placeholder:text-[#8a8073] focus:border-[#101010] focus:ring-2 focus:ring-[#ff4f01]/25"

export const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
export const brlCurto = (c: number) => {
  const v = c / 100
  if (Math.abs(v) >= 1_000_000) return `R$ ${(v / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`
  if (Math.abs(v) >= 1_000) return `R$ ${(v / 1_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
}
export const dataBr = (d: string | null | undefined) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "")
export const quando = (iso: string) => {
  const ms = Date.now() - new Date(iso).getTime()
  const min = Math.round(ms / 60000)
  if (min < 1) return "agora"
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.round(h / 24)
  if (d < 30) return `há ${d} dia${d > 1 ? "s" : ""}`
  return new Date(iso).toLocaleDateString("pt-BR")
}

export function StatusBadge({ status }: { status: string }) {
  if (status === "done") return <Badge tom="verde">Concluída</Badge>
  if (status === "processing") return <Badge tom="laranja">Processando</Badge>
  if (status === "error") return <Badge tom="vermelho">Com erro</Badge>
  return <Badge>{status}</Badge>
}
