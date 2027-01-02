import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"
import { sanitizeRules, CATEGORIES } from "@/lib/categorize"
import { isProOrAbove, rulesOf } from "@/lib/plan-gate"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  return NextResponse.json({ rules: rulesOf(user), categories: CATEGORIES, allowed: isProOrAbove(acc) })
}

export async function PUT(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  if (!isProOrAbove(acc)) return NextResponse.json({ error: "Regras de categorização fazem parte do plano Pro.", code: "PLAN" }, { status: 402 })
  const body = await req.json().catch(() => ({}))
  const rules = sanitizeRules((body as { rules?: unknown }).rules)
  const { error } = await createAdminClient().auth.admin.updateUserById(user.id, {
    user_metadata: { ...(user.user_metadata || {}), bf_rules: rules },
  })
  if (error) return NextResponse.json({ error: "Não foi possível salvar as regras." }, { status: 500 })
  return NextResponse.json({ ok: true, rules })
}
