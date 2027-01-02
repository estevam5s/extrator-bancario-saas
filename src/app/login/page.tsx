"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { supabase } from "@/lib/supabase";
import { loadTurnstile, ensureHuman, TURNSTILE_SITE_KEY } from "@/lib/turnstile-client";
import { BrandLockup, BrandMark } from "@/components/brand";
import { destinoSeguro } from "@/lib/destino";

export const dynamic = "force-dynamic";

// O cadastro está fechado: esta tela só entra. Contas novas são criadas pelo administrador.
export default function LoginPage() {
  return <Suspense fallback={null}><Entrar /></Suspense>;
}

const GoogleIcon = () => (
  <svg className="size-5" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.026 44 30.038 44 24c0-1.341-.138-2.65-.389-3.917z" />
  </svg>
);

function Entrar() {
  const router = useRouter();
  const params = useSearchParams();
  const next = destinoSeguro(params.get("next"), "/dashboard");
  const { user, loading, signIn, signInWithGoogle } = useAuth();
  const destino = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  // Já conectado (ex.: voltou do código do Telegram): segue para o painel em vez de pedir a senha de novo.
  useEffect(() => { if (!loading && user) router.replace(destino); }, [loading, user, router, destino]);

  const [modo, setModo] = useState<"entrar" | "recuperar">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);

  useEffect(() => { loadTurnstile(); }, []);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    const humano = await ensureHuman();
    if (!humano.ok) return setErro(humano.reason ?? "A verificação anti-robô falhou.");
    setCarregando(true);
    try {
      const { error } = await signIn(email, senha);
      if (error) return setErro(error.message?.includes("Invalid login") ? "E-mail ou senha incorretos." : error.message || "Não foi possível entrar.");
      router.replace(destino);
    } finally {
      setCarregando(false);
    }
  }

  async function recuperar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/redefinir-senha` });
    setCarregando(false);
    if (error) return setErro("Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos.");
    setEnviado(true);
  }

  const campo = "h-[52px] w-full rounded-2xl border border-[#cfc4b6] bg-[#fffaf4] px-4 text-[16px] text-[#101010] outline-none transition placeholder:text-[#9a9187] focus:border-[#101010] focus:ring-4 focus:ring-[#ff4f01]/20";

  return (
    <div className="flex min-h-dvh bg-[#fff6ec] text-[#101010]">
      <section className="flex flex-1 flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <a href="/" aria-label="BankFlow, página inicial"><BrandLockup /></a>
          <a href="/" aria-label="Voltar ao site" className="inline-flex items-center gap-1.5 rounded-full border border-[#cfc4b6] px-3 py-2 text-[14px] font-semibold hover:border-[#101010] sm:px-4">
            <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Voltar ao site</span>
          </a>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          {modo === "entrar" ? (
            <>
              <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.035em]">Entrar no painel</h1>
              <p className="mt-3 text-[16px] leading-[1.6] text-[#5b5b63]">Use o e-mail e a senha da sua conta BankFlow.</p>

              <button type="button" onClick={() => signInWithGoogle()}
                className="mt-8 flex h-[52px] w-full items-center justify-center gap-3 rounded-2xl border border-[#cfc4b6] bg-[#fffaf4] text-[15px] font-semibold hover:border-[#101010]">
                <GoogleIcon /> Entrar com Google
              </button>
              <div className="my-6 flex items-center gap-3 text-[13px] text-[#8a8278]">
                <span className="h-px flex-1 bg-[#ddd2c5]" /> ou com e-mail <span className="h-px flex-1 bg-[#ddd2c5]" />
              </div>

              <form onSubmit={entrar} className="space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-[14px] font-semibold">E-mail</span>
                  <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@empresa.com.br" className={campo} />
                </label>
                <label className="block">
                  <span className="mb-1.5 flex items-center justify-between text-[14px] font-semibold">
                    Senha
                    <button type="button" onClick={() => { setModo("recuperar"); setErro(""); }} className="text-[13px] font-semibold text-[#c2410c] hover:underline">Esqueci a senha</button>
                  </span>
                  <span className="relative block">
                    <input type={verSenha ? "text" : "password"} required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" className={campo + " pr-12"} />
                    <button type="button" onClick={() => setVerSenha(!verSenha)} aria-label={verSenha ? "Esconder senha" : "Mostrar senha"} className="absolute inset-y-0 right-3 grid place-items-center text-[#5b5b63] hover:text-[#101010]">
                      {verSenha ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                    </button>
                  </span>
                </label>

                {TURNSTILE_SITE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="light" data-language="pt-br" data-size="flexible" />}
                {erro && <p role="alert" className="rounded-2xl border border-[#f2b8b0] bg-[#fdecea] px-4 py-3 text-[14px] text-[#b42318]">{erro}</p>}

                <button type="submit" disabled={carregando} className="bf-btn bf-btn-tinta w-full disabled:opacity-60">
                  {carregando && <Loader2 className="size-4 animate-spin" />} Entrar
                </button>
              </form>
              <p className="mt-6 text-center text-[14px] text-[#5b5b63]">
                O cadastro está fechado. Para ter acesso, fale com o administrador.
              </p>
            </>
          ) : (
            <>
              <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.035em]">Recuperar a senha</h1>
              {enviado ? (
                <div className="mt-8 rounded-[22px] border border-[#cfc4b6] bg-[#fffaf4] p-6">
                  <MailCheck className="size-8 text-[#c2410c]" />
                  <p className="mt-4 text-[16px] leading-[1.6]">Se <strong>{email}</strong> tiver conta no BankFlow, chega um e-mail com o link para criar uma senha nova.</p>
                </div>
              ) : (
                <>
                  <p className="mt-3 text-[16px] leading-[1.6] text-[#5b5b63]">Informe o e-mail da conta. Enviamos um link para você criar uma senha nova.</p>
                  <form onSubmit={recuperar} className="mt-8 space-y-4">
                    <label className="block">
                      <span className="mb-1.5 block text-[14px] font-semibold">E-mail</span>
                      <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@empresa.com.br" className={campo} />
                    </label>
                    {erro && <p role="alert" className="rounded-2xl border border-[#f2b8b0] bg-[#fdecea] px-4 py-3 text-[14px] text-[#b42318]">{erro}</p>}
                    <button type="submit" disabled={carregando} className="bf-btn bf-btn-tinta w-full disabled:opacity-60">
                      {carregando && <Loader2 className="size-4 animate-spin" />} Enviar o link
                    </button>
                  </form>
                </>
              )}
              <button type="button" onClick={() => { setModo("entrar"); setEnviado(false); setErro(""); }} className="mt-6 inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold text-[#c2410c] hover:underline">
                <ArrowLeft className="size-4" /> Voltar para entrar
              </button>
            </>
          )}
        </div>
      </section>

      <aside className="relative hidden flex-1 p-3 lg:block">
        <div className="flex h-full flex-col justify-between overflow-hidden rounded-[32px] bg-[#101010] p-12 text-[#fff6ec]">
          <p className="font-display max-w-[460px] text-[40px] font-semibold leading-[1.08] tracking-[-0.03em]">
            O extrato do banco vira planilha <span className="text-[#ff4f01]">em colunas</span>, pronta para conciliar.
          </p>
          <div className="relative grid place-items-center">
            <div className="absolute size-[320px] rounded-full bg-[#ff4f01]" />
            <BrandMark className="relative h-auto w-[230px] bf-flutua" corBico="#fff6ec" title="BankFlow" />
          </div>
          <p className="text-[14px] text-[#fff6ec]/60">PDF, CSV, OFX e imagem viram Excel, CSV, OFX e QIF.</p>
        </div>
      </aside>
    </div>
  );
}
