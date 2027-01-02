import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { rateLimit } from "@/lib/rate-limit";
import { getUserFromRequest, isAdminEmail } from "@/lib/saas";
import { COOKIE_2FA, COOKIE_ATE, VALIDADE_2FA_S, conferirCodigo, criarProva, pedirCodigo, provaValida } from "@/lib/segundo-fator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const falha = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

// POST {} pede o código no Telegram; POST { challenge, code } confere e grava a prova em cookie HttpOnly.
export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  const admin = isAdminEmail(user?.email);
  if (!user?.email) return falha("sem_sessao", 401);

  const pote = await cookies();
  if (!admin || (await provaValida(pote.get(COOKIE_2FA)?.value, user.id))) return NextResponse.json({ ok: true, liberado: true });

  const b = (await req.json().catch(() => ({}))) as { challenge?: unknown; code?: unknown };
  if (b.code === undefined) {
    if (!(await rateLimit(`2fa-pedir:${user.id}`, 5, 900_000)).ok) return falha("rate_limited", 429);
    const r = await pedirCodigo(user.email);
    return r.desafio ? NextResponse.json({ ok: true, challenge: r.desafio }) : NextResponse.json({ ok: false, error: "envio", detail: r.erro }, { status: 502 });
  }

  if (!(await rateLimit(`2fa-conferir:${user.id}`, 8, 900_000)).ok) return falha("rate_limited", 429);
  if (!(await conferirCodigo(user.email, String(b.challenge ?? ""), String(b.code)))) return falha("invalid_code", 401);

  const opcoes = { secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: VALIDADE_2FA_S };
  pote.set(COOKIE_2FA, await criarProva(user.id), { ...opcoes, httpOnly: true });
  pote.set(COOKIE_ATE, String(Date.now() + VALIDADE_2FA_S * 1000), opcoes);
  return NextResponse.json({ ok: true, liberado: true });
}

// Ao sair da conta.
export async function DELETE() {
  const pote = await cookies();
  pote.delete(COOKIE_2FA);
  pote.delete(COOKIE_ATE);
  return NextResponse.json({ ok: true });
}
