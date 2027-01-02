import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"
import { exportAs } from "@/lib/export"
import { isProOrAbove } from "@/lib/plan-gate"

export const dynamic = "force-dynamic"

// GET ?id=<conv>&format=csv|xlsx|ofx|qif          → baixa uma conversão
// GET ?ids=<a>,<b>,...&format=...                 → mescla várias (plano Pro), ordenadas por data
// &category=<nome>&kind=credit|debit&q=<texto>     → filtros opcionais
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const url = new URL(req.url)
  const sp = url.searchParams
  const format = (sp.get("format") || "csv").toLowerCase()
  const ids = (sp.get("ids") || sp.get("id") || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50)
  if (!ids.length) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })

  const acc = await getAccessForUser(user.id, user.email)
  const allowed = ((acc.limits as Record<string, unknown>).exports as string[]) || ["csv"]
  if (!allowed.includes(format)) {
    return NextResponse.json({ error: `Exportação em ${format.toUpperCase()} está disponível em um plano superior.`, code: "FORMAT" }, { status: 402 })
  }
  if (ids.length > 1 && !isProOrAbove(acc)) {
    return NextResponse.json({ error: "Mesclar extratos faz parte do plano Pro.", code: "PLAN" }, { status: 402 })
  }

  const db = createAdminClient()
  const { data: convs } = await db.from("conversions").select("id,file_name,bank").in("id", ids).eq("user_id", user.id)
  if (!convs?.length || convs.length !== ids.length) return NextResponse.json({ error: "Conversão não encontrada" }, { status: 404 })

  let q = db.from("transactions").select("tx_date,description,amount,kind,balance,category,position,conversion_id").in("conversion_id", ids).eq("user_id", user.id)
  if (sp.get("category")) q = q.eq("category", sp.get("category")!)
  if (sp.get("kind") === "credit") q = q.gte("amount", 0)
  if (sp.get("kind") === "debit") q = q.lt("amount", 0)
  const { data: txs } = await q.order("position").limit(50000)
  let list = txs || []
  const term = (sp.get("q") || "").toLowerCase()
  if (term) list = list.filter((t) => (t.description || "").toLowerCase().includes(term))
  if (ids.length > 1) {
    const ord = new Map(ids.map((id, i) => [id, i]))
    list = [...list].sort((a, b) => (a.tx_date || "").localeCompare(b.tx_date || "") || (ord.get(a.conversion_id)! - ord.get(b.conversion_id)!) || a.position - b.position)
  }

  const banks = [...new Set(convs.map((c) => c.bank).filter(Boolean))]
  const { data, mime, ext } = exportAs(format, list, banks.length === 1 ? banks[0]! : undefined)
  const base = ids.length > 1 ? `extratos-mesclados-${new Date().toISOString().slice(0, 10)}` : (convs[0].file_name || "extrato").replace(/\.[^.]+$/, "")
  const body = typeof data === "string" ? data : (data as Uint8Array)
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": mime,
      "Content-Disposition": `attachment; filename="${base.replace(/"/g, "")}.${ext}"`,
    },
  })
}
