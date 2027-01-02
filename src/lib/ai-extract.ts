// Extração de extratos bancários por IA — fallback quando a heurística falha
// (PDFs com fonte/encoding quebrados, extratos escaneados, layouts atípicos).
//
// Dois provedores:
//  • OpenRouter — envia o PDF direto (file part) a um modelo multimodal com OCR.
//    Não precisa renderizar. Requer crédito na conta.
//  • Nvidia (NIM) — renderiza as páginas em imagem (pdfjs-dist + @napi-rs/canvas)
//    e envia a um modelo de visão. Tier gratuito generoso.
//
// O prompt pede os valores como STRING no formato original (ex.: "1.193,43") e o
// parser pt-BR converte para centavos — bem mais preciso que pedir float ao modelo.

import { moneyToCents, type ParseResult, type Tx } from "@/lib/parser"

const SYSTEM = `Você é um extrator de extratos bancários brasileiros. Receberá um extrato (PDF ou imagem) e deve listar TODAS as transações, na ordem exata em que aparecem, sem pular nenhuma linha.
Responda APENAS um JSON válido (NADA de texto antes ou depois, NADA de markdown), no formato:
{"banco":"<nome do banco ou vazio>","transacoes":[{"data":"DD/MM/AAAA","descricao":"<texto>","valor":"<valor EXATAMENTE como impresso, ex: 1.193,43 ou -233,00>","tipo":"credito|debito","saldo":"<saldo se houver ou vazio>"}]}
Regras:
- Mantenha o valor como string no formato original (ponto de milhar e vírgula decimal).
- tipo "debito" para saídas/pagamentos/compras/tarifas; "credito" para entradas/recebimentos/PIX recebido/TED recebida.
- Se a linha tiver sinal (- ou D para débito, + ou C para crédito), respeite-o.
- NÃO invente transações. NÃO inclua "saldo anterior", "saldo final", "saldo do dia" nem cabeçalhos como transação.
- Preserve descrições completas (nome do favorecido, tipo de operação).
- Comece a resposta diretamente com o caractere { .`

type AiTx = { data?: string; descricao?: string; valor?: string | number; tipo?: string; saldo?: string | number }

function normalizeDate(raw?: string): string | null {
  if (!raw) return null
  const m = String(raw).match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/)
  if (m) { let [, d, mo, y] = m; if (y.length === 2) y = "20" + y; return `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}` }
  const iso = String(raw).match(/(\d{4})-(\d{2})-(\d{2})/)
  return iso ? `${iso[1]}-${iso[2]}-${iso[3]}` : null
}

function toCents(v: string | number | undefined, kind: string): number | null {
  if (v === undefined || v === null || v === "") return null
  let cents = typeof v === "number" ? Math.round(v * 100) : moneyToCents(String(v))
  if (cents === null) return null
  // garante o sinal pelo tipo declarado
  if (kind === "debito") cents = -Math.abs(cents)
  else if (kind === "credito") cents = Math.abs(cents)
  return cents
}

function parseAiJson(text: string): ParseResult | null {
  if (!text) return null
  let s = text.trim()
  // remove cercas de markdown e ruído antes/depois do JSON
  s = s.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim()
  const a = s.indexOf("{"), b = s.lastIndexOf("}")
  if (a < 0 || b < 0) return null
  let obj: { banco?: string; transacoes?: AiTx[] }
  try { obj = JSON.parse(s.slice(a, b + 1)) } catch { return null }
  const list = obj.transacoes || []
  const txs: Tx[] = []
  for (const t of list) {
    const kind = (t.tipo || "").toLowerCase().includes("cred") ? "credit" : "debit"
    const amount = toCents(t.valor, t.tipo || "")
    if (amount === null) continue
    const desc = (t.descricao || "").toString().trim() || "Transação"
    // descarta linhas de saldo (não são transações), mesmo com valor preenchido pelo modelo
    if (/\b(saldo\s+(anterior|final|do dia|disponível|em conta|inicial)|saldo\s+bloqueado|total\s+de\s+(cr[ée]ditos|d[ée]bitos))\b/i.test(desc)) continue
    txs.push({
      tx_date: normalizeDate(t.data), description: desc.slice(0, 160),
      amount, kind: amount < 0 ? "debit" : "credit",
      balance: toCents(t.saldo, "") ?? null,
    })
  }
  if (!txs.length) return null
  const dates = txs.map((x) => x.tx_date).filter(Boolean).sort() as string[]
  return { transactions: txs, bank: obj.banco || null, period_start: dates[0] || null, period_end: dates[dates.length - 1] || null }
}

// ── OpenRouter: PDF nativo (sem render) ───────────────────────────────
export async function extractWithOpenRouter(pdf: Uint8Array): Promise<ParseResult | null> {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) return null
  const model = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash"
  const b64 = Buffer.from(pdf).toString("base64")
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "HTTP-Referer": "https://extrator-bancario-saas.vercel.app", "X-Title": "BankFlow" },
    body: JSON.stringify({
      model,
      provider: { data_collection: "deny" }, // extrato bancário: só fornecedor que não guarda nem treina
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: [
          { type: "text", text: "Extraia as transações deste extrato." },
          { type: "file", file: { filename: "extrato.pdf", file_data: `data:application/pdf;base64,${b64}` } },
        ] },
      ],
      plugins: [{ id: "file-parser", pdf: { engine: "native" } }],
      max_tokens: 8000, temperature: 0,
    }),
  })
  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${(await res.text()).slice(0, 160)}`)
  const json = await res.json()
  return parseAiJson(json?.choices?.[0]?.message?.content || "")
}

// ── Nvidia: renderiza páginas → modelo de visão ───────────────────────
// Renderiza páginas do PDF em PNG (base64) usando mupdf (WASM, sem binário nativo —
// roda no serverless da Vercel sem os problemas do canvas nativo).
// Escala 1.6x equilibra legibilidade e tamanho do PNG (menos payload = menos
// chance de timeout/memória no serverless que o 2x causava).
async function renderPdfToImages(pdf: Uint8Array, maxPages = 6): Promise<string[]> {
  const mupdf = await import("mupdf")
  const doc = mupdf.Document.openDocument(pdf, "application/pdf")
  const n = Math.min(doc.countPages(), maxPages)
  const out: string[] = []
  for (let i = 0; i < n; i++) {
    const page = doc.loadPage(i)
    const pix = page.toPixmap(mupdf.Matrix.scale(1.6, 1.6), mupdf.ColorSpace.DeviceRGB, false, true)
    const png = pix.asPNG()
    out.push(Buffer.from(png).toString("base64"))
    pix.destroy?.()
    page.destroy?.()
  }
  doc.destroy?.()
  return out
}

// fetch com timeout — evita a rota (e o front) ficarem pendurados quando a API
// de visão demora demais (causa do travamento em "90%").
async function fetchWithTimeout(url: string, init: RequestInit, ms: number): Promise<Response> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    return await fetch(url, { ...init, signal: ctrl.signal })
  } finally {
    clearTimeout(t)
  }
}

async function nvidiaPage(key: string, model: string, b64: string): Promise<ParseResult | null> {
  const res = await fetchWithTimeout("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "user", content: [
          { type: "text", text: SYSTEM + "\n\nA imagem a seguir é uma página do extrato." },
          { type: "image_url", image_url: { url: `data:image/png;base64,${b64}` } },
        ] },
      ],
      max_tokens: 4000, temperature: 0,
    }),
  }, 55_000)
  if (!res.ok) throw new Error(`Nvidia ${res.status}: ${(await res.text()).slice(0, 160)}`)
  const json = await res.json()
  return parseAiJson(json?.choices?.[0]?.message?.content || "")
}

// executa promessas com concorrência limitada (evita rajada que estoura memória).
async function mapLimit<T, R>(items: T[], limit: number, fn: (x: T) => Promise<R>): Promise<PromiseSettledResult<R>[]> {
  const out: PromiseSettledResult<R>[] = new Array(items.length)
  let idx = 0
  async function worker() {
    while (idx < items.length) {
      const cur = idx++
      out[cur] = await fn(items[cur]).then((v) => ({ status: "fulfilled", value: v } as const)).catch((e) => ({ status: "rejected", reason: e } as const))
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return out
}

export async function extractWithNvidia(pdf: Uint8Array): Promise<ParseResult | null> {
  const key = process.env.NVIDIA_API_KEY
  if (!key) return null
  const model = process.env.NVIDIA_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b"
  const images = await renderPdfToImages(pdf)
  if (!images.length) return null

  // páginas em paralelo, mas no máx. 3 por vez (equilíbrio velocidade x memória)
  const settled = await mapLimit(images, 3, (b64) => nvidiaPage(key, model, b64))
  // se TODAS falharem, propaga o erro p/ o orquestrador
  if (settled.every((s) => s.status === "rejected")) {
    const first = settled.find((s) => s.status === "rejected") as PromiseRejectedResult | undefined
    throw new Error(first?.reason?.message || "Nvidia: falha em todas as páginas")
  }

  const merged: Tx[] = []
  let bank: string | null = null
  for (const s of settled) {
    if (s.status === "fulfilled" && s.value) { merged.push(...s.value.transactions); bank = bank || s.value.bank }
  }
  if (!merged.length) return null
  const dates = merged.map((x) => x.tx_date).filter(Boolean).sort() as string[]
  return { transactions: merged, bank, period_start: dates[0] || null, period_end: dates[dates.length - 1] || null }
}

// ── Orquestra: tenta OpenRouter, depois Nvidia ────────────────────────
export function hasAiProvider(): boolean {
  return !!(process.env.OPENROUTER_API_KEY || process.env.NVIDIA_API_KEY)
}

export async function extractWithAI(pdf: Uint8Array): Promise<{ result: ParseResult | null; provider: string | null; error?: string }> {
  const errs: string[] = []
  if (process.env.OPENROUTER_API_KEY) {
    try { const r = await extractWithOpenRouter(pdf); if (r && r.transactions.length) return { result: r, provider: "openrouter" } }
    catch (e) { errs.push("openrouter: " + (e as Error).message) }
  }
  if (process.env.NVIDIA_API_KEY) {
    try { const r = await extractWithNvidia(pdf); if (r && r.transactions.length) return { result: r, provider: "nvidia" } }
    catch (e) { errs.push("nvidia: " + (e as Error).message) }
  }
  return { result: null, provider: null, error: errs.join(" | ") || undefined }
}
