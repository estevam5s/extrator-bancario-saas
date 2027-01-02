"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

// A chave antiga era "shiftnfe-cookie-consent" (herdada de outro projeto). Quem já tinha
// respondido continua valendo: as duas chaves são lidas.
const KEY = "bankflow-cookie-consent";
const KEY_ANTIGA = "shiftnfe-cookie-consent";

export function CookieConsent() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem(KEY) && !localStorage.getItem(KEY_ANTIGA)) setShow(true); } catch {}
  }, []);
  const decide = (v: "essential" | "accepted") => {
    try { localStorage.setItem(KEY, v); } catch {}
    setShow(false);
  };
  if (!show) return null;
  return (
    <div role="dialog" aria-labelledby="cookies-titulo" aria-describedby="cookies-texto"
      className="fixed inset-x-3 bottom-3 z-[9998] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-w-[420px]">
      <div className="rounded-[22px] border border-[#101010] bg-[#fff6ec] p-4 text-[#101010] shadow-[0_6px_0_0_#101010] sm:p-5">
        <div className="flex items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ff4f01]">
            <Cookie className="size-5" strokeWidth={2.2} />
          </span>
          <div>
            <p id="cookies-titulo" className="font-display text-[19px] font-semibold leading-tight">Sobre os cookies</p>
            <p id="cookies-texto" className="mt-1.5 text-[14px] leading-[1.55] text-[#4a4a52]">
              Hoje usamos só os essenciais, que mantêm você conectado.<span className="hidden sm:inline"> Se um dia houver cookies de medição, eles dependem do seu aceite.</span>{" "}
              <Link href="/legal/cookies" className="font-semibold text-[#c2410c] underline underline-offset-2">Como usamos</Link>
              {" · "}
              <Link href="/legal/privacidade" className="font-semibold text-[#c2410c] underline underline-offset-2">Privacidade</Link>
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => decide("essential")}
            className="h-11 rounded-full border border-[#101010] text-[14px] font-semibold hover:bg-[#101010]/5">
            Só os essenciais
          </button>
          <button type="button" onClick={() => decide("accepted")}
            className="h-11 rounded-full bg-[#101010] text-[14px] font-semibold text-[#fff6ec] hover:bg-[#2a2a2a]">
            Aceitar todos
          </button>
        </div>
      </div>
    </div>
  );
}
