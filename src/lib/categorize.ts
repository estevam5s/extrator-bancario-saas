// Categorização de lançamentos bancários por palavras da descrição.
// Regras do usuário (plano Pro em diante) vêm antes das regras padrão.

export type Rule = { match: string; category: string }

export const CATEGORIES = [
  "Receitas", "Pix recebido", "Pix enviado", "Transferências", "Tarifas bancárias", "Impostos e taxas",
  "Contas de consumo", "Folha e pró-labore", "Fornecedores", "Cartão de crédito", "Investimentos",
  "Empréstimos", "Saques", "Alimentação", "Transporte", "Saúde", "Assinaturas e software", "Boletos", "Outros",
] as const

// [categoria, padrão, só para débito? (true) / só crédito? (false) / ambos (undefined)]
const DEFAULT: [string, RegExp, boolean?][] = [
  ["Tarifas bancárias", /\b(tarifa|tar\b|pacote serv|cesta|anuidade|manut(encao|enção)? conta|iof)\b/i],
  ["Impostos e taxas", /\b(darf|das\b|simples nac|gps\b|inss|fgts|iptu|ipva|gru\b|sefaz|receita fed|tributo|imposto|icms|iss\b)/i],
  ["Contas de consumo", /\b(energia|enel|cemig|celesc|copel|light\b|cpfl|neoenergia|equatorial|sabesp|casan|cedae|agua|água|saneamento|vivo|claro|tim\b|oi\b|internet|telefon|gas\b|comgas)/i],
  ["Folha e pró-labore", /\b(salario|salário|folha|pro.?labore|pró.?labore|ferias|férias|rescis|13o|decimo terceiro)/i],
  ["Cartão de crédito", /\b(fatura|cartao|cartão|visa\b|master(card)?\b|elo\b|amex|nubank fatura)/i, true],
  ["Investimentos", /\b(aplica(cao|ção)|resgate|cdb|lci|lca|tesouro|poupan(ca|ça)|invest|rdb|fundo)\b/i],
  ["Empréstimos", /\b(emprestimo|empréstimo|financiamento|parcela contrato|consignado|juros)\b/i],
  ["Saques", /\b(saque|saq\b|atm\b|caixa eletr)/i, true],
  ["Alimentação", /\b(ifood|restaurante|lanchonete|padaria|mercado|supermercado|atacad|assai|carrefour|pao de acucar|açougue|hortifruti)/i, true],
  ["Transporte", /\b(uber|99 ?app|99pop|posto|combust|shell|ipiranga|petrobras br|estaciona|pedagio|pedágio|sem parar|veloe|conectcar)/i, true],
  ["Saúde", /\b(farmacia|farmácia|drogaria|droga ?raia|pague menos|hospital|clinica|clínica|laborat|unimed|amil|hapvida|odonto)/i, true],
  ["Assinaturas e software", /\b(google|microsoft|apple\.com|netflix|spotify|amazon prime|adobe|aws|github|vercel|canva|notion|zoom)/i, true],
  ["Pix recebido", /\bpix\b/i, false],
  ["Pix enviado", /\bpix\b/i, true],
  ["Boletos", /\b(boleto|pag(amento)? (de )?tit(ulo)?|pagto|liquidacao|liquidação)\b/i, true],
  ["Transferências", /\b(ted|doc|transf|transferencia|transferência)\b/i],
  ["Fornecedores", /\b(fornec|compra|nf\b|nota fiscal)\b/i, true],
  ["Receitas", /\b(venda|recebimento|credito cobranca|crédito cobrança|deposito|depósito|rendimento|estorno)\b/i, false],
]

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

export function categorize(description: string, amount: number, rules: Rule[] = []): string {
  const d = description || ""
  const nd = norm(d)
  for (const r of rules) {
    const m = norm(r.match || "").trim()
    if (m && nd.includes(m)) return r.category
  }
  const debit = amount < 0
  for (const [cat, re, onlyDebit] of DEFAULT) {
    if (onlyDebit === true && !debit) continue
    if (onlyDebit === false && debit) continue
    if (re.test(d) || re.test(nd)) return cat
  }
  return debit ? "Outros" : "Receitas"
}

export function sanitizeRules(input: unknown): Rule[] {
  if (!Array.isArray(input)) return []
  return input
    .map((r) => ({ match: String((r as Rule)?.match || "").trim().slice(0, 60), category: String((r as Rule)?.category || "").trim().slice(0, 40) }))
    .filter((r) => r.match.length >= 2 && r.category.length >= 2)
    .slice(0, 100)
}
