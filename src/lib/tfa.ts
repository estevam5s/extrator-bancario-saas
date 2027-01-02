// Segundo fator do administrador, lado do navegador. Quem pede, confere e guarda a prova é o servidor (/api/2fa);
// aqui só se conversa com ele. O cookie `tfa_ate` evita ida e volta à tela do código, mas não libera nada.
import { supabase } from "@/lib/supabase";

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BankFlow";
export const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "contato@estevamsouza.com.br").toLowerCase();
export const isAdminEmail = (email?: string | null) => !!email && email.toLowerCase() === ADMIN_EMAIL;

export type TfaResposta = { ok: boolean; liberado?: boolean; challenge?: string; error?: string; detail?: string };

async function post(corpo: object): Promise<TfaResposta> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15_000);
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    const r = await fetch("/api/2fa", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(corpo),
      signal: ctrl.signal,
    });
    const j = await r.json().catch(() => ({}));
    return { ok: false, error: `http_${r.status}`, ...j };
  } catch (e) {
    return { ok: false, error: (e as Error)?.name === "AbortError" ? "timeout" : "network" };
  } finally {
    clearTimeout(t);
  }
}

export const requestOtp = () => post({});
export const verifyOtp = (challenge: string, code: string) => post({ challenge, code });

export function hasValidProof(): boolean {
  const m = typeof document === "undefined" ? null : /(?:^|;\s*)tfa_ate=(\d+)/.exec(document.cookie);
  return !!m && Date.now() < Number(m[1]);
}

export async function esquecerProva() {
  try { await fetch("/api/2fa", { method: "DELETE" }); } catch { /* o cookie vence sozinho */ }
}
