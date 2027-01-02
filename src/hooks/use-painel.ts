"use client"
import { useCallback, useEffect, useState } from "react"
import { authFetch } from "@/contexts/auth-context"

// Cache curto compartilhado entre a casca (sino, busca) e as páginas, para não repetir chamadas.
const cache = new Map<string, { at: number; p: Promise<unknown> }>()
const TTL = 30_000

export function invalidar(prefixo = "") {
  for (const k of [...cache.keys()]) if (k.startsWith(prefixo)) cache.delete(k)
}

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(!!path)
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    if (!path) return
    let vivo = true
    setCarregando(true)
    let hit = cache.get(path)
    if (!hit || Date.now() - hit.at > TTL) {
      hit = { at: Date.now(), p: authFetch(path).then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || `Erro ${r.status}`); return j }) }
      cache.set(path, hit)
      hit.p.catch(() => cache.delete(path))
    }
    hit.p.then((d) => { if (vivo) { setData(d as T); setErro(null) } }).catch((e: Error) => { if (vivo) setErro(e.message) }).finally(() => { if (vivo) setCarregando(false) })
    return () => { vivo = false }
  }, [path, versao])

  const recarregar = useCallback(() => { if (path) cache.delete(path); setVersao((v) => v + 1) }, [path])
  return { data, erro, carregando, recarregar }
}

export async function baixar(path: string, nome: string): Promise<string | null> {
  const r = await authFetch(path)
  if (!r.ok) { const d = await r.json().catch(() => ({})); return d.error || "Não foi possível gerar o arquivo." }
  const cd = r.headers.get("content-disposition") || ""
  const m = /filename="([^"]+)"/.exec(cd)
  const blob = await r.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url; a.download = m?.[1] || nome; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return null
}

export type DashboardData = {
  total_conversions: number; done: number; success_rate: number | null; transactions: number
  pages_used: number; pages_prev: number; pages_limit: number
  conversions_month: number; conversions_prev: number; conversions_limit: number
  tx_month: number; tx_prev: number; credit_month: number; debit_month: number; errors_month: number
  plan_name: string; trial_ends_at: string | null
  weeks: { week: string; sent: number; done: number; transactions: number }[]
  banks: { bank: string; count: number }[]
  recent: { id: string; file_name: string; bank: string | null; status: string; error: string | null; tx_count: number; created_at: string }[]
}
