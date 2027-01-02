"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { BrandLockup } from "@/components/brand";
import { supabase } from "@/lib/supabase";
import { esquecerProva, isAdminEmail, requestOtp, verifyOtp, hasValidProof } from "@/lib/tfa";

// Segunda etapa do login do admin: código de 6 dígitos enviado pelo Telegram (@SecSaaS_Bot).
function destinoSeguro(r: string | null) {
  return r && r.startsWith("/dashboard") && !r.startsWith("//") ? r : "/dashboard";
}

export default function TwoFactorPage() {
  const [fase, setFase] = useState<"enviando" | "codigo" | "falhou">("enviando");
  const [challenge, setChallenge] = useState("");
  const [codigo, setCodigo] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState("");
  const [email, setEmail] = useState("");
  const [destino, setDestino] = useState("/dashboard");

  const enviar = useCallback(async () => {
    setFase("enviando"); setMsg("");
    const res = await requestOtp();
    if (res.ok && res.liberado) { window.location.replace(destinoSeguro(new URLSearchParams(window.location.search).get("redirect"))); return; }
    if (res?.ok && res.challenge) { setChallenge(res.challenge); setFase("codigo"); }
    else setFase("falhou");
  }, []);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const e = p.get("email") || "";
    const d = destinoSeguro(p.get("redirect"));
    setEmail(e); setDestino(d);
    if (!isAdminEmail(e) || hasValidProof()) { window.location.replace(d); return; }
    enviar();
  }, [enviar]);

  async function verificar() {
    if (codigo.length !== 6) return;
    setOcupado(true); setMsg("");
    const r = await verifyOtp(challenge, codigo);
    setOcupado(false);
    if (r.ok && r.liberado) { window.location.replace(destino); }
    else { setMsg("Código inválido ou vencido. Confira no Telegram ou peça outro."); setCodigo(""); }
  }

  async function sair() { await esquecerProva(); await supabase.auth.signOut(); window.location.replace("/login"); }

  return (
    <div className="flex min-h-dvh flex-col bg-[#fff6ec] px-5 py-6 text-[#101010]">
      <a href="/" aria-label="BankFlow, página inicial" className="self-start"><BrandLockup /></a>
      <div className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-[420px] rounded-[26px] border border-[#101010] bg-[#fffdf9] p-7 shadow-[0_8px_0_0_#101010]">
          <span className="grid size-12 place-items-center rounded-full bg-[#101010] text-[#ff4f01]"><ShieldCheck className="size-6" /></span>
          <h1 className="mt-5 font-display text-[26px] font-semibold leading-tight tracking-[-0.5px]">Confirme que é você</h1>
          {fase === "enviando" && <p className="mt-2 text-[15px] text-[#5b5b63]">Enviando o código para o seu Telegram…</p>}
          {fase === "falhou" && (
            <>
              <p className="mt-2 text-[15px] text-[#5b5b63]">O serviço do código no Telegram não respondeu. Sua senha está certa; falta só esta etapa.</p>
              <button onClick={() => enviar()} className="bf-btn bf-btn-tinta mt-6 w-full">Tentar de novo</button>
            </>
          )}
          {fase === "codigo" && (
            <>
              <p className="mt-2 text-[15px] text-[#5b5b63]">Digite o código de 6 dígitos que o <b className="text-[#101010]">@SecSaaS_Bot</b> mandou no Telegram para {email}.</p>
              <form onSubmit={(e) => { e.preventDefault(); verificar(); }}>
                <label htmlFor="codigo" className="sr-only">Código</label>
                <input
                  id="codigo" autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={codigo}
                  onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
                  className="mt-6 h-16 w-full rounded-2xl border border-[#cfc4b6] bg-[#fffaf4] text-center font-display text-[30px] font-semibold tracking-[0.5em] outline-none focus:border-[#101010] focus:ring-4 focus:ring-[#ff4f01]/20"
                />
                <button type="submit" disabled={ocupado || codigo.length !== 6} className="bf-btn bf-btn-tinta mt-4 w-full disabled:opacity-50">{ocupado ? "Conferindo…" : "Entrar no painel"}</button>
              </form>
              <button onClick={() => enviar()} className="mt-3 w-full text-center text-[14px] font-semibold text-[#c2410c] hover:underline">Mandar outro código</button>
            </>
          )}
          {msg && <p role="alert" className="mt-4 rounded-xl border border-[#c8283a]/30 bg-[#c8283a]/10 px-3 py-2 text-[14px] text-[#a01f2f]">{msg}</p>}
          <button onClick={sair} className="mt-6 w-full text-center text-[13.5px] text-[#5b5b63] hover:text-[#101010]">Sair e voltar ao login</button>
        </div>
      </div>
    </div>
  );
}
