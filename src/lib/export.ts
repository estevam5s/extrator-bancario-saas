// Exportadores de transações para CSV, Excel (XLSX), OFX e QIF.
// Geram strings/bytes prontos para download. Sem dependências pesadas.

export type ExportTx = {
  tx_date: string | null
  description: string
  amount: number       // centavos
  kind: string
  balance: number | null
  category?: string | null
}

const reais = (cents: number) => (cents / 100).toFixed(2)
const reaisBr = (cents: number) => (cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// ── CSV (pt-BR, separador ;) ──────────────────────────────────────────
export function toCSV(txs: ExportTx[]): string {
  // célula que começa com = + - @ viraria fórmula no Excel
  const esc = (v: string) => `"${(v || "").replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`
  const head = ["Data", "Descrição", "Categoria", "Tipo", "Valor (R$)", "Saldo (R$)"].join(";")
  const rows = txs.map((t) => [
    t.tx_date || "", esc(t.description), esc(t.category || ""),
    t.kind === "credit" ? "Crédito" : "Débito",
    reaisBr(t.amount), t.balance != null ? reaisBr(t.balance) : "",
  ].join(";"))
  return "﻿" + [head, ...rows].join("\r\n")
}

// ── QIF ───────────────────────────────────────────────────────────────
export function toQIF(txs: ExportTx[]): string {
  const out = ["!Type:Bank"]
  for (const t of txs) {
    if (t.tx_date) { const [y, m, d] = t.tx_date.split("-"); out.push(`D${d}/${m}/${y}`) }
    out.push(`T${reais(t.amount)}`)
    out.push(`P${t.description}`)
    if (t.category) out.push(`L${t.category}`)
    out.push("^")
  }
  return out.join("\n")
}

// ── OFX (1.0 SGML) ────────────────────────────────────────────────────
export function toOFX(txs: ExportTx[], opts: { bank?: string } = {}): string {
  const dt = (d: string | null) => (d ? d.replace(/-/g, "") + "120000" : "20000101120000")
  const now = new Date().toISOString().slice(0, 10).replace(/-/g, "") + "120000"
  const dates = txs.map((t) => t.tx_date).filter(Boolean).sort() as string[]
  const start = dates[0] ? dt(dates[0]) : now
  const end = dates[dates.length - 1] ? dt(dates[dates.length - 1]) : now
  const fitid = (i: number, t: ExportTx) => `${(t.tx_date || "").replace(/-/g, "")}${i}${Math.abs(t.amount)}`
  const trns = txs.map((t, i) => `<STMTTRN>
<TRNTYPE>${t.amount < 0 ? "DEBIT" : "CREDIT"}
<DTPOSTED>${dt(t.tx_date)}
<TRNAMT>${reais(t.amount)}
<FITID>${fitid(i, t)}
<MEMO>${(t.description || "").replace(/[<>&]/g, " ").slice(0, 100)}
</STMTTRN>`).join("\n")

  return `OFXHEADER:100
DATA:OFXSGML
VERSION:102
SECURITY:NONE
ENCODING:USASCII
CHARSET:1252
COMPRESSION:NONE
OLDFILEUID:NONE
NEWFILEUID:NONE

<OFX>
<SIGNONMSGSRSV1><SONRS><STATUS><CODE>0<SEVERITY>INFO</STATUS><DTSERVER>${now}<LANGUAGE>POR</SONRS></SIGNONMSGSRSV1>
<BANKMSGSRSV1><STMTTRNRS><TRNUID>1<STATUS><CODE>0<SEVERITY>INFO</STATUS>
<STMTRS><CURDEF>BRL<BANKACCTFROM><BANKID>0<ACCTID>${(opts.bank || "BANKFLOW").toUpperCase().replace(/\s/g, "")}<ACCTTYPE>CHECKING</BANKACCTFROM>
<BANKTRANLIST><DTSTART>${start}<DTEND>${end}
${trns}
</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1>
</OFX>`
}

// ── XLSX (mínimo, Open XML — sem dependências) ────────────────────────
// Gera um .xlsx válido (zip com 4 partes). Implementa um zip "store" (sem compressão).
function crc32(buf: Uint8Array): number {
  let c = ~0
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}

function zipStore(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const enc = new TextEncoder()
  const chunks: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  const u16 = (n: number) => new Uint8Array([n & 255, (n >> 8) & 255])
  const u32 = (n: number) => new Uint8Array([n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255])
  for (const f of files) {
    const nameBytes = enc.encode(f.name)
    const crc = crc32(f.data)
    const local = concat([
      u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0),
      u32(crc), u32(f.data.length), u32(f.data.length), u16(nameBytes.length), u16(0),
      nameBytes, f.data,
    ])
    chunks.push(local)
    central.push(concat([
      u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0),
      u32(crc), u32(f.data.length), u32(f.data.length), u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0),
      u32(offset), nameBytes,
    ]))
    offset += local.length
  }
  const centralData = concat(central)
  const end = concat([
    u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
    u32(centralData.length), u32(offset), u16(0),
  ])
  return concat([...chunks, centralData, end])
}

function concat(arrs: Uint8Array[]): Uint8Array {
  const len = arrs.reduce((s, a) => s + a.length, 0)
  const out = new Uint8Array(len); let o = 0
  for (const a of arrs) { out.set(a, o); o += a.length }
  return out
}

function xmlEscape(s: string): string {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

export function toXLSX(txs: ExportTx[]): Uint8Array {
  const enc = new TextEncoder()
  const header = ["Data", "Descrição", "Categoria", "Tipo", "Valor", "Saldo"]
  const rowsXml: string[] = []
  // header
  rowsXml.push(`<row r="1">` + header.map((h, i) => `<c r="${col(i)}1" t="inlineStr"><is><t>${xmlEscape(h)}</t></is></c>`).join("") + `</row>`)
  txs.forEach((t, ri) => {
    const r = ri + 2
    const cells = [
      strCell(col(0) + r, t.tx_date || ""),
      strCell(col(1) + r, t.description || ""),
      strCell(col(2) + r, t.category || ""),
      strCell(col(3) + r, t.kind === "credit" ? "Crédito" : "Débito"),
      numCell(col(4) + r, t.amount / 100),
      t.balance != null ? numCell(col(5) + r, t.balance / 100) : "",
    ].join("")
    rowsXml.push(`<row r="${r}">${cells}</row>`)
  })
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowsXml.join("")}</sheetData></worksheet>`

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`
  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Extrato" sheetId="1" r:id="rId1"/></sheets></workbook>`
  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`

  return zipStore([
    { name: "[Content_Types].xml", data: enc.encode(contentTypes) },
    { name: "_rels/.rels", data: enc.encode(rels) },
    { name: "xl/workbook.xml", data: enc.encode(workbook) },
    { name: "xl/_rels/workbook.xml.rels", data: enc.encode(wbRels) },
    { name: "xl/worksheets/sheet1.xml", data: enc.encode(sheet) },
  ])
}

function col(i: number): string {
  let s = ""; i++
  while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26) }
  return s
}
function strCell(ref: string, v: string) { return `<c r="${ref}" t="inlineStr"><is><t>${xmlEscape(v)}</t></is></c>` }
function numCell(ref: string, v: number) { return `<c r="${ref}"><v>${v}</v></c>` }

export function exportAs(format: string, txs: ExportTx[], bank?: string): { data: string | Uint8Array; mime: string; ext: string } {
  switch (format) {
    case "xlsx": return { data: toXLSX(txs), mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ext: "xlsx" }
    case "ofx": return { data: toOFX(txs, { bank }), mime: "application/x-ofx", ext: "ofx" }
    case "qif": return { data: toQIF(txs), mime: "application/qif", ext: "qif" }
    default: return { data: toCSV(txs), mime: "text/csv;charset=utf-8", ext: "csv" }
  }
}
