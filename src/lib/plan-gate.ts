import type { getAccessForUser } from "@/lib/saas"
import { sanitizeRules, type Rule } from "@/lib/categorize"

type Access = Awaited<ReturnType<typeof getAccessForUser>>

// Funções do plano Pro em diante (regras, lote, mesclar): mesmo critério do "batch" do plano.
export function isProOrAbove(acc: Access): boolean {
  return acc.isAdmin || (acc.limits as Record<string, unknown>).batch === true
}

// Regras ficam no user_metadata do Supabase Auth (sem tabela nova).
export function rulesOf(user: { user_metadata?: Record<string, unknown> } | null): Rule[] {
  return sanitizeRules(user?.user_metadata?.bf_rules)
}
