import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"
import { exportAs } from "@/lib/export"

export const dynamic = "force-dynamic"

// GET ?id=<conv>&format=csv|xlsx|ofx|qif → baixa o arquivo
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const url = new URL(req.url)
  const id = url.searchParams.get("id")
  const format = (url.searchParams.get("format") || "csv").toLowerCase()
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })

  const acc = await getAccessForUser(user.id, user.email)
  const allowed = (acc.limits as Record<string, unknown>).exports as string[] || ["csv"]
  if (!allowed.includes(format)) {
    return NextResponse.json({ error: `Exportação em ${format.toUpperCase()} está disponível em um plano superior.`, code: "FORMAT" }, { status: 402 })
  }

  const db = createAdminClient()
  const { data: conv } = await db.from("conversions").select("file_name,bank").eq("id", id).eq("user_id", user.id).maybeSingle()
  if (!conv) return NextResponse.json({ error: "Conversão não encontrada" }, { status: 404 })
  const { data: txs } = await db.from("transactions").select("tx_date,description,amount,kind,balance,category").eq("conversion_id", id).eq("user_id", user.id).order("position")

  const { data, mime, ext } = exportAs(format, txs || [], conv.bank || undefined)
  const base = (conv.file_name || "extrato").replace(/\.[^.]+$/, "")
  const body = typeof data === "string" ? data : (data as Uint8Array)
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": mime,
      "Content-Disposition": `attachment; filename="${base}.${ext}"`,
    },
  })
}
