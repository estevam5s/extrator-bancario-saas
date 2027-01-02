"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { BrandLockup } from "@/components/brand";

// Destino do link "Esqueci a senha". O Supabase abre a sessão de recuperação pela URL;
// aqui a pessoa só define a senha nova.
export default function RedefinirSenha() {
  const router = useRouter();
  const [pronto, setPronto] = useState<"esperando" | "ok" | "invalido">("esperando");
  const [senha, setSenha] = useState("");
  const [senha2, setSenha2] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (evento === "PASSWORD_RECOVERY" || sessao) setPronto("ok");
    });
    supabase.auth.getSession().then(({ data: d }) => { if (d.session) setPronto("ok"); });
    const t = setTimeout(() => setPronto((p) => (p === "esperando" ? "invalido" : p)), 6000);
    return () => { data.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    if (senha.length < 8) return setErro("Use pelo menos 8 caracteres.");
    if (senha !== senha2) return setErro("As duas senhas não são iguais.");
    setSalvando(true);
    const { error } = await supabase.auth.updateUser({ password: senha });
    setSalvando(false);
    if (error) return setErro(error.message || "Não foi possível salvar a senha.");
    router.push("/dashboard");
  }

  const campo = "h-[52px] w-full rounded-2xl border border-[#cfc4b6] bg-[#fffaf4] px-4 text-[16px] outline-none focus:border-[#101010] focus:ring-4 focus:ring-[#ff4f01]/20";

  return (
    <main className="flex min-h-dvh flex-col bg-[#fff6ec] px-5 py-6 text-[#101010] sm:px-10">
      <a href="/" aria-label="BankFlow, página inicial"><BrandLockup /></a>
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
        <h1 className="font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.035em]">Criar senha nova</h1>
        {pronto === "esperando" && <p className="mt-6 flex items-center gap-2 text-[#5b5b63]"><Loader2 className="size-4 animate-spin" /> Conferindo o link…</p>}
        {pronto === "invalido" && (
          <p className="mt-6 text-[16px] leading-[1.6] text-[#5b5b63]">
            Este link venceu ou já foi usado. <a href="/login" className="font-semibold text-[#c2410c] underline">Peça outro na tela de entrar</a>.
          </p>
        )}
        {pronto === "ok" && (
          <form onSubmit={salvar} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[14px] font-semibold">Senha nova</span>
              <input type="password" autoComplete="new-password" required value={senha} onChange={(e) => setSenha(e.target.value)} className={campo} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[14px] font-semibold">Repita a senha</span>
              <input type="password" autoComplete="new-password" required value={senha2} onChange={(e) => setSenha2(e.target.value)} className={campo} />
            </label>
            {erro && <p role="alert" className="rounded-2xl border border-[#f2b8b0] bg-[#fdecea] px-4 py-3 text-[14px] text-[#b42318]">{erro}</p>}
            <button type="submit" disabled={salvando} className="bf-btn bf-btn-tinta w-full disabled:opacity-60">
              {salvando && <Loader2 className="size-4 animate-spin" />} Salvar e entrar
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
