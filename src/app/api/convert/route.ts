import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"
import { parseCSV, parseOFX, parseStatementText, type ParseResult } from "@/lib/parser"
import { extractWithAI, hasAiProvider } from "@/lib/ai-extract"
import { categorize } from "@/lib/categorize"
import { rulesOf } from "@/lib/plan-gate"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 300

function detectType(name: string, content: string): "pdf" | "csv" | "ofx" {
  const n = name.toLowerCase()
  if (n.endsWith(".ofx") || /<OFX>|<STMTTRN>/i.test(content.slice(0, 2000))) return "ofx"
  if (n.endsWith(".csv") || n.endsWith(".txt")) return "csv"
  return "pdf"
}

// Texto de PDF com fonte/encoding quebrado vira "lixo" (poucas letras reais,
// muitos símbolos). Detecta para acionar a extração por IA (visão/OCR).
function looksGarbled(text: string): boolean {
  const t = (text || "").replace(/\s+/g, "")
  if (t.length < 40) return true // PDF escaneado (quase sem texto)
  const letters = (t.match(/[a-zA-ZÀ-ÿ]/g) || []).length
  const words = (text.match(/[a-zA-ZÀ-ÿ]{3,}/g) || []).length
  const letterRatio = letters / t.length
  // muitos extratos legíveis têm letterRatio > 0.45 e dezenas de palavras
  return letterRatio < 0.4 || words < 15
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
    let aiProvider: string | null = null
    let aiError: string | undefined
    if (ftype === "csv") {
      result = parseCSV(new TextDecoder("utf-8", { fatal: false }).decode(buf))
    } else if (ftype === "ofx") {
      result = parseOFX(new TextDecoder("latin1").decode(buf))
    } else {
      // guarda uma cópia intacta p/ a IA — o unpdf "detacha" o buffer ao extrair texto
      const aiBytes = Uint8Array.from(buf)
      // PDF → extrai texto (heurística) usando uma cópia descartável
      const { extractText, getDocumentProxy } = await import("unpdf")
      const pdf = await getDocumentProxy(Uint8Array.from(buf))
      pages = pdf.numPages || 1
      const { text } = await extractText(pdf, { mergePages: true })
      const fullText = Array.isArray(text) ? text.join("\n") : text
      result = parseStatementText(fullText)

      // A heurística é frágil em PDFs com fonte/encoding quebrados ou escaneados.
      // Aciona a IA quando: 0 transações, poucas transações (<4) ou texto ilegível.
      const heuristicCount = result.transactions.length
      const needAI = hasAiProvider() && (heuristicCount < 4 || looksGarbled(fullText))
      if (needAI) {
        try {
          const ai = await extractWithAI(aiBytes)
          if (ai.result && ai.result.transactions.length > heuristicCount) {
            result = ai.result
            aiProvider = ai.provider
          }
          if (ai.error) aiError = ai.error
        } catch (e) {
          aiError = (e as Error).message
        }
      }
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
      const msg = hasAiProvider()
        ? "Não conseguimos reconhecer transações neste arquivo, mesmo com a IA. Verifique se o PDF é um extrato bancário legível."
        : "Não conseguimos reconhecer transações neste arquivo. Tente um PDF de texto (não digitalizado) ou um CSV/OFX."
      await db.from("conversions").update({ status: "error", error: aiError ? `IA: ${aiError}`.slice(0, 200) : "Nenhuma transação reconhecida", pages, bank: result.bank }).eq("id", convId)
      return NextResponse.json({ error: msg, code: "EMPTY", conversion_id: convId }, { status: 422 })
    }

    let credit = 0, debit = 0
    const rules = rulesOf(user)
    const txRows = txs.map((t, i) => {
      if (t.amount >= 0) credit += t.amount; else debit += Math.abs(t.amount)
      return {
        conversion_id: convId, user_id: user.id, tx_date: t.tx_date, description: t.description,
        amount: t.amount, kind: t.kind, balance: t.balance, position: i,
        category: categorize(t.description, t.amount, rules),
      }
    })
    // insere em lotes
    for (let i = 0; i < txRows.length; i += 500) {
      await db.from("transactions").insert(txRows.slice(i, i + 500))
    }

    await db.from("conversions").update({
      status: "done", pages, bank: result.bank, tx_count: txs.length,
      total_credit: credit, total_debit: debit, source: aiProvider ? `ai:${aiProvider}` : "upload",
      period_start: result.period_start, period_end: result.period_end,
    }).eq("id", convId)

    return NextResponse.json({
      conversion_id: convId, tx_count: txs.length, bank: result.bank, pages,
      total_credit: credit, total_debit: debit, ai: aiProvider,
      ai_error: aiError || undefined,
      period_start: result.period_start, period_end: result.period_end,
    })
  } catch (e: unknown) {
    await db.from("conversions").update({ status: "error", error: (e as Error).message?.slice(0, 200) }).eq("id", convId)
    return NextResponse.json({ error: "Falha ao processar o arquivo: " + (e as Error).message, conversion_id: convId }, { status: 500 })
  }
}
