"use client";

import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { BrandLockup } from "@/components/brand";

const LINKS = [
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#formatos", label: "Formatos" },
  { href: "#recursos", label: "Recursos" },
  { href: "#planos", label: "Planos" },
  { href: "#perguntas", label: "Perguntas" },
];

/** Cabeçalho do site: logo à esquerda, menu em pílula preta à direita. Sem cadastro: só Entrar ou Painel. */
export function SiteHeader() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [logado, setLogado] = useState(false);

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    supabase.auth.getSession().then(({ data }) => setLogado(!!data.session)).catch(() => {});
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = aberto ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [aberto]);

  const acesso = logado ? { href: "/dashboard", label: "Painel" } : { href: "/login", label: "Entrar" };

  return (
    <header className={`sticky top-0 z-50 transition-colors duration-300 ${rolou ? "bg-creme/90 backdrop-blur-md" : "bg-creme"}`}>
      <div className="mx-auto flex h-20 max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
        <a href="/" aria-label="BankFlow, início"><BrandLockup /></a>

        <nav aria-label="Seções" className="hidden items-center rounded-full bg-tinta p-1.5 lg:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={"/" + l.href} className="rounded-full px-4 py-2.5 text-[15px] font-semibold text-creme/85 hover:bg-white/10 hover:text-creme">
              {l.label}
            </a>
          ))}
          <a href={acesso.href} className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-laranja px-5 py-2.5 text-[15px] font-bold text-tinta hover:bg-[#ff6a26]">
            {acesso.label} <ArrowUpRight className="size-4" strokeWidth={2.5} />
          </a>
        </nav>

        <button type="button" onClick={() => setAberto(true)} aria-label="Abrir menu" className="grid size-12 place-items-center rounded-full bg-tinta text-creme lg:hidden">
          <Menu className="size-5" />
        </button>
      </div>

      {aberto && (
        <div className="fixed inset-0 z-[70] flex min-h-dvh flex-col bg-tinta px-5 pb-8 pt-4 text-creme sm:px-8 lg:hidden">
          <div className="flex h-16 items-center justify-between">
            <BrandLockup claro />
            <button type="button" onClick={() => setAberto(false)} aria-label="Fechar menu" className="grid size-12 place-items-center rounded-full bg-white/10">
              <X className="size-6" />
            </button>
          </div>
          <nav aria-label="Seções" className="mt-10 flex flex-col">
            {LINKS.map((l) => (
              <a key={l.href} href={"/" + l.href} onClick={() => setAberto(false)} className="font-display border-b border-white/10 py-4 text-[32px] font-semibold leading-none tracking-tight">
                {l.label}
              </a>
            ))}
          </nav>
          <a href={acesso.href} className="bf-btn bf-btn-laranja mt-auto w-full" style={{ boxShadow: "0 5px 0 0 #7a2a06" }}>
            {acesso.label}
          </a>
        </div>
      )}
    </header>
  );
}
