import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest } from "@/lib/saas"

export const dynamic = "force-dynamic"

// GET            → lista de conversões
// GET ?id=<conv> → conversão + transações
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const db = createAdminClient()
  const id = new URL(req.url).searchParams.get("id")

  if (id) {
    const { data: conv } = await db.from("conversions").select("*").eq("id", id).eq("user_id", user.id).maybeSingle()
    if (!conv) return NextResponse.json({ error: "Conversão não encontrada" }, { status: 404 })
    const { data: txs } = await db.from("transactions").select("*").eq("conversion_id", id).eq("user_id", user.id).order("position")
    return NextResponse.json({ conversion: conv, transactions: txs || [] })
  }

  const { data } = await db.from("conversions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(200)
  return NextResponse.json({ conversions: data || [] })
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("conversions").delete().eq("id", id).eq("user_id", user.id)
  return NextResponse.json({ ok: true })
}
