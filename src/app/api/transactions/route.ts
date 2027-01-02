import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest } from "@/lib/saas"
import { categorize } from "@/lib/categorize"
import { rulesOf } from "@/lib/plan-gate"

export const dynamic = "force-dynamic"

// PATCH { id, category?, description? } → edita um lançamento do próprio usuário
export async function PATCH(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const b = (await req.json().catch(() => ({}))) as { id?: string; category?: string; description?: string }
  if (!b.id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  const patch: Record<string, string> = {}
  if (typeof b.category === "string") patch.category = b.category.trim().slice(0, 40)
  if (typeof b.description === "string" && b.description.trim()) patch.description = b.description.trim().slice(0, 300)
  if (!Object.keys(patch).length) return NextResponse.json({ error: "Nada para alterar" }, { status: 400 })
  const { data, error } = await createAdminClient().from("transactions").update(patch).eq("id", b.id).eq("user_id", user.id).select("id,category,description").maybeSingle()
  if (error || !data) return NextResponse.json({ error: "Lançamento não encontrado" }, { status: 404 })
  return NextResponse.json({ ok: true, transaction: data })
}

// POST { conversion_id?, only_empty? } → recategoriza (uma conversão ou todas)
export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const b = (await req.json().catch(() => ({}))) as { conversion_id?: string; only_empty?: boolean }
  const db = createAdminClient()
  const rules = rulesOf(user)
  let updated = 0
  for (let from = 0; ; from += 1000) {
    let q = db.from("transactions").select("id,description,amount,category").eq("user_id", user.id).order("id").range(from, from + 999)
    if (b.conversion_id) q = q.eq("conversion_id", b.conversion_id)
    const { data } = await q
    if (!data?.length) break
    const groups = new Map<string, string[]>()
    for (const t of data) {
      if (b.only_empty && t.category) continue
      const cat = categorize(t.description || "", t.amount || 0, rules)
      if (cat === t.category) continue
      groups.set(cat, [...(groups.get(cat) || []), t.id])
    }
    for (const [cat, ids] of groups) {
      await db.from("transactions").update({ category: cat }).in("id", ids).eq("user_id", user.id)
      updated += ids.length
    }
    if (data.length < 1000) break
  }
  return NextResponse.json({ ok: true, updated })
}
