import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"

export const dynamic = "force-dynamic"

const DIA = 86_400_000

export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  const db = createAdminClient()
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)
  const prevStart = new Date(start); prevStart.setMonth(prevStart.getMonth() - 1)

  const [{ data: convs }, txCount] = await Promise.all([
    db.from("conversions").select("id,file_name,bank,status,error,pages,tx_count,total_credit,total_debit,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(2000),
    db.from("transactions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
  ])
  const list = convs || []
  const inMonth = (c: { created_at: string }) => c.created_at >= start.toISOString()
  const inPrev = (c: { created_at: string }) => c.created_at >= prevStart.toISOString() && c.created_at < start.toISOString()
  const monthConvs = list.filter(inMonth)
  const prevConvs = list.filter(inPrev)
  const sum = (arr: typeof list, k: "pages" | "tx_count" | "total_credit" | "total_debit") => arr.reduce((s, c) => s + (c[k] || 0), 0)
  const done = list.filter((c) => c.status === "done").length
  const finished = list.filter((c) => c.status !== "processing").length

  // últimas 8 semanas (segunda a domingo), enviadas × concluídas
  const now = new Date()
  const monday = new Date(now); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const ini = new Date(monday.getTime() - (7 - i) * 7 * DIA)
    const fim = new Date(ini.getTime() + 7 * DIA)
    const w = list.filter((c) => { const t = new Date(c.created_at).getTime(); return t >= ini.getTime() && t < fim.getTime() })
    return {
      week: ini.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      sent: w.length,
      done: w.filter((c) => c.status === "done").length,
      transactions: w.reduce((s, c) => s + (c.tx_count || 0), 0),
    }
  })

  const banks = new Map<string, number>()
  for (const c of list) if (c.status === "done") banks.set(c.bank || "Não identificado", (banks.get(c.bank || "Não identificado") || 0) + 1)

  const limits = acc.limits as Record<string, unknown>
  return NextResponse.json({
    total_conversions: list.length,
    done,
    success_rate: finished ? Math.round((done / finished) * 100) : null,
    transactions: txCount.count || 0,
    pages_used: sum(monthConvs, "pages"),
    pages_prev: sum(prevConvs, "pages"),
    pages_limit: limits.pages_month ?? 10,
    conversions_month: monthConvs.length,
    conversions_prev: prevConvs.length,
    conversions_limit: limits.conversions_month ?? 5,
    tx_month: sum(monthConvs, "tx_count"),
    tx_prev: sum(prevConvs, "tx_count"),
    credit_month: sum(monthConvs, "total_credit"),
    debit_month: sum(monthConvs, "total_debit"),
    errors_month: monthConvs.filter((c) => c.status === "error").length,
    plan_name: acc.isAdmin ? "Enterprise" : acc.trialActive ? "Teste Pro" : (acc.plan?.name as string) || "Inicial",
    trial_ends_at: acc.trialActive ? acc.trialEndsAt : null,
    weeks,
    banks: [...banks.entries()].map(([bank, count]) => ({ bank, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    recent: list.slice(0, 8).map((c) => ({ id: c.id, file_name: c.file_name, bank: c.bank, status: c.status, error: c.error, tx_count: c.tx_count, created_at: c.created_at })),
  })
}
