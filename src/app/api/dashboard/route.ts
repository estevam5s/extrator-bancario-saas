import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  const db = createAdminClient()
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)

  const [{ data: convs }, txCount] = await Promise.all([
    db.from("conversions").select("status,pages,tx_count,created_at").eq("user_id", user.id),
    db.from("transactions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
  ])
  const list = convs || []
  const monthConvs = list.filter((c) => c.created_at >= start.toISOString())
  const pagesUsed = monthConvs.reduce((s, c) => s + (c.pages || 0), 0)
  const convsMonth = monthConvs.length
  const done = list.filter((c) => c.status === "done").length

  const limits = acc.limits as Record<string, unknown>
  return NextResponse.json({
    total_conversions: list.length,
    done,
    transactions: txCount.count || 0,
    pages_used: pagesUsed,
    pages_limit: limits.pages_month ?? 10,
    conversions_month: convsMonth,
    conversions_limit: limits.conversions_month ?? 5,
    plan_name: acc.isAdmin ? "Enterprise" : acc.trialActive ? "Teste Pro" : (acc.plan?.name as string) || "Inicial",
  })
}
