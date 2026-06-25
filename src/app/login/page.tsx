"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";

function useCountdown() {
  const [t, setT] = useState({ d: 24, h: 10, m: 3, s: 45 });
  useEffect(() => {
    const id = setInterval(() => setT((p) => {
      let { d, h, m, s } = p;
      s--; if (s < 0) { s = 59; m--; } if (m < 0) { m = 59; h--; } if (h < 0) { h = 23; d--; } if (d < 0) { d = 24; }
      return { d, h, m, s };
    }), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(params.get("mode") === "signup" ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cd = useCountdown();
  const passRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setLoading(true);
    const { error } = mode === "login" ? await signIn(email, password) : await signUp(email, password, name);
    setLoading(false);
    if (error) { setError(error.message?.includes("Invalid login") ? "E-mail ou senha incorretos." : (error.message || "Falha na autenticação.")); return; }
    router.push(next);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form panel */}
      <div className="flex items-center justify-center bg-[#f4f4f4] px-6 py-12">
        <div className="w-full max-w-[400px]">
          <Link href="/" className="text-[22px] font-medium tracking-[-0.3px] text-[#494fdf]">BankFlow</Link>
          <h1 className="mt-12 text-[34px] font-medium tracking-[-0.4px] text-[#191c1f]">
            {mode === "login" ? "Entrar" : "Criar conta"}
          </h1>
          <p className="mt-2 text-[15px] text-[#505a63]">
            {mode === "login" ? "Acesse seu painel de conversões." : "Comece com 7 dias grátis no nível Pro."}
          </p>

          {error && <p className="mt-6 rounded-xl border border-[#e23b4a]/20 bg-[#e23b4a]/10 px-4 py-3 text-sm text-[#e23b4a]">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {mode === "signup" && (
              <Field label="Seu nome">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Maria Silva" required className="login-inp" />
              </Field>
            )}
            <Field label="Seu e-mail">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com" required autoComplete="email" className="login-inp" />
            </Field>
            <Field label="Senha" extra={mode === "login" ? <span className="text-[14px] font-medium text-[#494fdf]">Esqueceu?</span> : undefined}>
              <input ref={passRef} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Digite sua senha" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} className="login-inp" />
            </Field>

            {mode === "login" && (
              <label className="flex items-center gap-2 text-[14px] text-[#505a63]">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-[#c9c9cd] accent-[#494fdf]" />
                Manter conectado
              </label>
            )}

            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#494fdf] py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#3a40c4] disabled:opacity-60">
              {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
              {mode === "login" ? "Entrar" : "Criar conta grátis"}
            </button>
          </form>

          <p className="mt-8 text-center text-[14px] text-[#505a63]">
            {mode === "login" ? "Não tem conta? " : "Já tem conta? "}
            <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); }} className="font-semibold text-[#494fdf]">
              {mode === "login" ? "Criar conta BankFlow" : "Entrar"}
            </button>
          </p>
        </div>
      </div>

      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-[#494fdf] lg:flex lg:flex-col lg:justify-end">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#5a60ef] via-[#494fdf] to-[#3a40c4]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative z-10 p-12">
          <svg viewBox="0 0 320 220" className="mb-10 w-full max-w-[420px] opacity-90" fill="none">
            <rect x="20" y="30" width="280" height="160" rx="16" fill="white" fillOpacity="0.08" />
            <rect x="40" y="55" width="120" height="10" rx="5" fill="white" fillOpacity="0.5" />
            <rect x="40" y="80" width="240" height="8" rx="4" fill="white" fillOpacity="0.25" />
            <rect x="40" y="100" width="240" height="8" rx="4" fill="white" fillOpacity="0.25" />
            <rect x="40" y="120" width="180" height="8" rx="4" fill="white" fillOpacity="0.25" />
            <rect x="40" y="150" width="90" height="24" rx="12" fill="white" />
          </svg>
          <p className="max-w-md text-[24px] font-medium leading-[1.4] tracking-[-0.2px] text-white">
            &ldquo;Converto os extratos dos meus clientes em Excel em segundos. O BankFlow economiza horas do meu escritório toda semana.&rdquo;
          </p>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-[15px] font-semibold text-white">JA</div>
            <div>
              <p className="text-[15px] font-medium text-white">Joana Arruda</p>
              <p className="text-[13px] text-white/72">Contadora · Plano Pro</p>
            </div>
          </div>
          <div className="mt-10 grid max-w-md grid-cols-4 gap-3">
            {[["Dias", cd.d], ["Horas", cd.h], ["Min", cd.m], ["Seg", cd.s]].map(([l, v]) => (
              <div key={l as string} className="rounded-2xl bg-white/10 py-3 text-center">
                <p className="text-[22px] font-medium text-white">{String(v).padStart(2, "0")}</p>
                <p className="text-[11px] uppercase tracking-wide text-white/60">{l}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-white/60">Oferta de lançamento: 20% off no plano anual.</p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, extra, children }: { label: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-[14px] font-medium text-[#191c1f]">{label}{extra}</span>
      {children}
    </label>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-[#f4f4f4]"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#494fdf] border-t-transparent" /></div>}>
      <LoginInner />
    </Suspense>
  );
}
