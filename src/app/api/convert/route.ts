import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"
import { parseCSV, parseOFX, parseStatementText, type ParseResult } from "@/lib/parser"

export const dynamic = "force-dynamic"
export const maxDuration = 60

function detectType(name: string, content: string): "pdf" | "csv" | "ofx" {
  const n = name.toLowerCase()
  if (n.endsWith(".ofx") || /<OFX>|<STMTTRN>/i.test(content.slice(0, 2000))) return "ofx"
  if (n.endsWith(".csv") || n.endsWith(".txt")) return "csv"
  return "pdf"
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  if (!acc.hasAccess && acc.realSlug === "inicial") { /* inicial ainda pode usar dentro do limite */ }

  const limits = acc.limits as Record<string, unknown>
  const db = createAdminClient()

  // gating: conversões/mês
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)
  const convMax = (limits.conversions_month as number) ?? 5
  if (convMax !== -1) {
    const { count } = await db.from("conversions").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", start.toISOString())
    if ((count || 0) >= convMax) {
      return NextResponse.json({ error: `Limite de conversões do plano atingido (${convMax}/mês). Faça upgrade.`, code: "LIMIT" }, { status: 402 })
    }
  }

  const form = await req.formData().catch(() => null)
  const file = form?.get("file") as File | null
  if (!file) return NextResponse.json({ error: "Envie um arquivo" }, { status: 400 })
  if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "Arquivo muito grande (máx. 15 MB)" }, { status: 400 })

  const buf = new Uint8Array(await file.arrayBuffer())
  const headText = new TextDecoder("utf-8", { fatal: false }).decode(buf.slice(0, 4000))
  const ftype = detectType(file.name, headText)

  // gating: tipo de entrada permitido
  const allowedInputs = (limits.inputs as string[]) || ["pdf", "csv", "ofx"]
  if (!allowedInputs.includes(ftype)) {
    return NextResponse.json({ error: `O formato ${ftype.toUpperCase()} não está disponível no seu plano.`, code: "FORMAT" }, { status: 402 })
  }

  // cria registro de conversão
  const { data: conv } = await db.from("conversions").insert({
    user_id: user.id, file_name: file.name, file_type: ftype, status: "processing",
  }).select("id").single()
  const convId = conv?.id as string

  try {
    let result: ParseResult
    let pages = 1
    if (ftype === "csv") {
      result = parseCSV(new TextDecoder("utf-8", { fatal: false }).decode(buf))
    } else if (ftype === "ofx") {
      result = parseOFX(new TextDecoder("latin1").decode(buf))
    } else {
      // PDF → extrai texto
      const { extractText, getDocumentProxy } = await import("unpdf")
      const pdf = await getDocumentProxy(buf)
      pages = pdf.numPages || 1
      const { text } = await extractText(pdf, { mergePages: true })
      result = parseStatementText(Array.isArray(text) ? text.join("\n") : text)
    }

    // gating: páginas/mês
    const pagesMax = (limits.pages_month as number) ?? 10
    if (pagesMax !== -1) {
      const { data: rows } = await db.from("conversions").select("pages").eq("user_id", user.id).gte("created_at", start.toISOString())
      const used = (rows || []).reduce((s, r) => s + (r.pages || 0), 0)
      if (used + pages > pagesMax) {
        await db.from("conversions").update({ status: "error", error: "limite de páginas", pages }).eq("id", convId)
        return NextResponse.json({ error: `Limite de páginas do plano atingido (${pagesMax}/mês). Você usou ${used}, este arquivo tem ${pages}.`, code: "PAGES" }, { status: 402 })
      }
    }

    const txs = result.transactions
    if (!txs.length) {
      await db.from("conversions").update({ status: "error", error: "Nenhuma transação reconhecida", pages, bank: result.bank }).eq("id", convId)
      return NextResponse.json({ error: "Não conseguimos reconhecer transações neste arquivo. Tente um PDF de texto (não digitalizado) ou um CSV/OFX.", code: "EMPTY", conversion_id: convId }, { status: 422 })
    }

    let credit = 0, debit = 0
    const txRows = txs.map((t, i) => {
      if (t.amount >= 0) credit += t.amount; else debit += Math.abs(t.amount)
      return {
        conversion_id: convId, user_id: user.id, tx_date: t.tx_date, description: t.description,
        amount: t.amount, kind: t.kind, balance: t.balance, position: i,
      }
    })
    // insere em lotes
    for (let i = 0; i < txRows.length; i += 500) {
      await db.from("transactions").insert(txRows.slice(i, i + 500))
    }

    await db.from("conversions").update({
      status: "done", pages, bank: result.bank, tx_count: txs.length,
      total_credit: credit, total_debit: debit,
      period_start: result.period_start, period_end: result.period_end,
    }).eq("id", convId)

    return NextResponse.json({
      conversion_id: convId, tx_count: txs.length, bank: result.bank, pages,
      total_credit: credit, total_debit: debit,
      period_start: result.period_start, period_end: result.period_end,
    })
  } catch (e: unknown) {
    await db.from("conversions").update({ status: "error", error: (e as Error).message?.slice(0, 200) }).eq("id", convId)
    return NextResponse.json({ error: "Falha ao processar o arquivo: " + (e as Error).message, conversion_id: convId }, { status: 500 })
  }
}
