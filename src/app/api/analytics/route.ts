import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest } from "@/lib/saas"
import { categorize } from "@/lib/categorize"
import { rulesOf } from "@/lib/plan-gate"

export const dynamic = "force-dynamic"

// GET ?from=YYYY-MM-DD&to=YYYY-MM-DD&conversion=<id> → números dos lançamentos do usuário
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const sp = new URL(req.url).searchParams
  const from = sp.get("from"), to = sp.get("to"), conversion = sp.get("conversion")
  const db = createAdminClient()
  const rules = rulesOf(user)

  type T = { tx_date: string | null; description: string | null; amount: number; category: string | null; conversion_id: string }
  const rows: T[] = []
  for (let i = 0; i < 20; i++) {
    let q = db.from("transactions").select("tx_date,description,amount,category,conversion_id").eq("user_id", user.id).order("tx_date", { ascending: true }).range(i * 1000, i * 1000 + 999)
    if (from) q = q.gte("tx_date", from)
    if (to) q = q.lte("tx_date", to)
    if (conversion) q = q.eq("conversion_id", conversion)
    const { data } = await q
    if (!data?.length) break
    rows.push(...(data as T[]))
    if (data.length < 1000) break
  }

  const { data: convs } = await db.from("conversions").select("id,bank,file_name").eq("user_id", user.id)
  const bankOf = new Map((convs || []).map((c) => [c.id, c.bank || "Não identificado"]))

  const months = new Map<string, { credit: number; debit: number }>()
  const cats = new Map<string, { total: number; count: number; kind: "credit" | "debit" }>()
  const banks = new Map<string, { credit: number; debit: number; count: number }>()
  const days = new Map<string, number>()
  let credit = 0, debit = 0, uncategorized = 0
  for (const t of rows) {
    const a = t.amount || 0
    const m = (t.tx_date || "").slice(0, 7) || "sem data"
    const mm = months.get(m) || { credit: 0, debit: 0 }
    if (a >= 0) { mm.credit += a; credit += a } else { mm.debit += -a; debit += -a }
    months.set(m, mm)
    if (!t.category) uncategorized++
    const cat = t.category || categorize(t.description || "", a, rules)
    const key = `${a >= 0 ? "c" : "d"}:${cat}`
    const cc = cats.get(key) || { total: 0, count: 0, kind: a >= 0 ? "credit" : "debit" }
    cc.total += Math.abs(a); cc.count++; cats.set(key, cc)
    const b = bankOf.get(t.conversion_id) || "Não identificado"
    const bb = banks.get(b) || { credit: 0, debit: 0, count: 0 }
    if (a >= 0) bb.credit += a; else bb.debit += -a
    bb.count++; banks.set(b, bb)
    if (t.tx_date) days.set(t.tx_date, (days.get(t.tx_date) || 0) + a)
  }

  const sorted = [...rows].sort((x, y) => x.amount - y.amount)
  const pick = (t: T) => ({ tx_date: t.tx_date, description: t.description, amount: t.amount, category: t.category || categorize(t.description || "", t.amount, rules), bank: bankOf.get(t.conversion_id) || null, conversion_id: t.conversion_id })

  // saldo acumulado por dia (fluxo de caixa do período)
  let run = 0
  const flow = [...days.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([d, v]) => { run += v; return { day: d, net: v, cumulative: run } })

  return NextResponse.json({
    count: rows.length, credit, debit, net: credit - debit, uncategorized,
    months: [...months.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({ month, ...v, net: v.credit - v.debit })),
    categories: [...cats.entries()].map(([k, v]) => ({ category: k.slice(2), ...v })).sort((a, b) => b.total - a.total),
    banks: [...banks.entries()].map(([bank, v]) => ({ bank, ...v })).sort((a, b) => b.count - a.count),
    top_debits: sorted.slice(0, 8).filter((t) => t.amount < 0).map(pick),
    top_credits: sorted.slice(-8).reverse().filter((t) => t.amount > 0).map(pick),
    flow,
    truncated: rows.length >= 20000,
  })
}
