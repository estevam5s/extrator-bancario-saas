// Parser de extratos bancários: detecta e estrutura transações a partir de
// texto (PDF), CSV ou OFX. Valores monetários em centavos.

export type Tx = {
  tx_date: string | null      // YYYY-MM-DD
  description: string
  amount: number              // centavos (negativo = débito)
  kind: "credit" | "debit"
  balance: number | null
}

export type ParseResult = {
  transactions: Tx[]
  bank: string | null
  period_start: string | null
  period_end: string | null
}

// ── helpers ───────────────────────────────────────────────────────────
// Converte "1.234,56" (pt-BR) ou "1,234.56" (en) em centavos
export function moneyToCents(raw: string): number | null {
  if (!raw) return null
  let s = raw.trim().replace(/[R$\s]/g, "")
  let neg = false
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1) }
  if (s.endsWith("-") || s.startsWith("-")) { neg = true; s = s.replace(/-/g, "") }
  if (/D$/i.test(s)) { neg = true; s = s.slice(0, -1) }
  else if (/C$/i.test(s)) { s = s.slice(0, -1) }
  // formato pt-BR: ponto = milhar, vírgula = decimal
  if (s.includes(",") && s.includes(".")) {
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) s = s.replace(/\./g, "").replace(",", ".")
    else s = s.replace(/,/g, "")
  } else if (s.includes(",")) {
    s = s.replace(",", ".")
  }
  const n = parseFloat(s)
  if (isNaN(n)) return null
  const cents = Math.round(Math.abs(n) * 100)
  return neg ? -cents : cents
}

function parseDate(raw: string): string | null {
  if (!raw) return null
  let m = raw.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/)
  if (m) {
    let [, d, mo, y] = m
    if (y.length === 2) y = "20" + y
    return `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`
  }
  m = raw.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  return null
}

function detectBank(text: string): string | null {
  const t = text.toLowerCase()
  const banks: [string, string][] = [
    ["nubank", "Nubank"], ["nu pagamentos", "Nubank"], ["itau", "Itaú"], ["itaú", "Itaú"],
    ["bradesco", "Bradesco"], ["banco do brasil", "Banco do Brasil"], ["santander", "Santander"],
    ["caixa", "Caixa"], ["inter", "Banco Inter"], ["c6 bank", "C6 Bank"], ["sicoob", "Sicoob"],
    ["sicredi", "Sicredi"], ["banrisul", "Banrisul"], ["original", "Banco Original"], ["picpay", "PicPay"],
    ["mercado pago", "Mercado Pago"], ["pagbank", "PagBank"], ["safra", "Safra"], ["btg", "BTG Pactual"],
  ]
  for (const [k, name] of banks) if (t.includes(k)) return name
  return null
}

// ── CSV ───────────────────────────────────────────────────────────────
export function parseCSV(content: string): ParseResult {
  const lines = content.split(/\r?\n/).filter((l) => l.trim())
  if (!lines.length) return { transactions: [], bank: null, period_start: null, period_end: null }
  const delim = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ";" : ","
  const split = (l: string): string[] => {
    const out: string[] = []; let cur = ""; let q = false
    for (const ch of l) {
      if (ch === '"') q = !q
      else if (ch === delim && !q) { out.push(cur); cur = "" }
      else cur += ch
    }
    out.push(cur); return out.map((x) => x.trim().replace(/^"|"$/g, ""))
  }
  const header = split(lines[0]).map((h) => h.toLowerCase())
  const findCol = (...names: string[]) => header.findIndex((h) => names.some((n) => h.includes(n)))
  const di = findCol("data", "date"), de = findCol("descri", "histórico", "historico", "lançamento", "lancamento", "memo", "title")
  const vi = findCol("valor", "amount", "value"), bi = findCol("saldo", "balance")
  const hasHeader = di >= 0 || vi >= 0
  const rows = hasHeader ? lines.slice(1) : lines
  const txs: Tx[] = []
  for (const line of rows) {
    const cols = split(line)
    const dateRaw = di >= 0 ? cols[di] : cols.find((c) => /\d{1,2}[\/.-]\d{1,2}/.test(c)) || ""
    const amtRaw = vi >= 0 ? cols[vi] : cols.find((c) => /\d+[.,]\d{2}/.test(c)) || ""
    const amount = moneyToCents(amtRaw)
    if (amount === null) continue
    const desc = de >= 0 ? cols[de] : cols.filter((c) => c !== cols[di] && c !== cols[vi]).join(" ").trim()
    txs.push({
      tx_date: parseDate(dateRaw), description: desc || "Transação", amount,
      kind: amount < 0 ? "debit" : "credit", balance: bi >= 0 ? moneyToCents(cols[bi]) : null,
    })
  }
  return finalize(txs, detectBank(content))
}

// ── OFX ───────────────────────────────────────────────────────────────
export function parseOFX(content: string): ParseResult {
  const txs: Tx[] = []
  const blocks = content.match(/<STMTTRN>[\s\S]*?<\/STMTTRN>/gi) || content.match(/<STMTTRN>[\s\S]*?(?=<STMTTRN>|<\/BANKTRANLIST>)/gi) || []
  const tag = (block: string, name: string) => {
    const m = block.match(new RegExp(`<${name}>([^<\r\n]*)`, "i"))
    return m ? m[1].trim() : ""
  }
  for (const b of blocks) {
    const amtRaw = tag(b, "TRNAMT")
    const amount = moneyToCents(amtRaw)
    if (amount === null) continue
    const dt = tag(b, "DTPOSTED").slice(0, 8)
    const tx_date = dt.length === 8 ? `${dt.slice(0, 4)}-${dt.slice(4, 6)}-${dt.slice(6, 8)}` : null
    const desc = tag(b, "MEMO") || tag(b, "NAME") || "Transação"
    txs.push({ tx_date, description: desc, amount, kind: amount < 0 ? "debit" : "credit", balance: null })
  }
  return finalize(txs, detectBank(content))
}

// ── Texto (PDF) — heurística para extratos brasileiros ────────────────
// Procura linhas com: <data> <descrição> <valor> [<saldo>]
export function parseStatementText(text: string): ParseResult {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean)
  const txs: Tx[] = []
  const dateRe = /(\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)/
  const moneyRe = /(-?\(?R?\$?\s?\d{1,3}(?:\.\d{3})*,\d{2}\)?\s?[DC]?|-?\$?\d{1,3}(?:,\d{3})*\.\d{2})/g
  for (const line of lines) {
    const dm = line.match(dateRe)
    if (!dm) continue
    const monies = line.match(moneyRe)
    if (!monies || !monies.length) continue
    // último valor pode ser saldo; o de transação é o penúltimo se houver 2+
    let amountRaw: string, balanceRaw: string | null = null
    if (monies.length >= 2) { amountRaw = monies[monies.length - 2]; balanceRaw = monies[monies.length - 1] }
    else amountRaw = monies[0]
    const amount = moneyToCents(amountRaw)
    if (amount === null || amount === 0) continue
    // descrição: o que está entre a data e o primeiro valor
    let desc = line
    const dIdx = line.indexOf(dm[1])
    desc = line.slice(dIdx + dm[1].length)
    const vIdx = desc.indexOf(amountRaw)
    if (vIdx > 0) desc = desc.slice(0, vIdx)
    desc = desc.replace(/\s+/g, " ").trim() || "Transação"
    if (desc.length > 140) desc = desc.slice(0, 140)
    txs.push({
      tx_date: parseDate(dm[1]), description: desc, amount,
      kind: amount < 0 ? "debit" : "credit", balance: balanceRaw ? moneyToCents(balanceRaw) : null,
    })
  }
  return finalize(txs, detectBank(text))
}

function finalize(txs: Tx[], bank: string | null): ParseResult {
  const dates = txs.map((t) => t.tx_date).filter(Boolean).sort() as string[]
  return {
    transactions: txs,
    bank,
    period_start: dates[0] || null,
    period_end: dates[dates.length - 1] || null,
  }
}
