"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import {
  Bell, ChartColumn, CreditCard, Download, FilePlus2, History, House, LayoutDashboard, LifeBuoy,
  LogOut, PanelLeft, Search, ShieldCheck, Tags, TriangleAlert, UserRound, X, FileText, CircleCheck, Clock,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { isAdminEmail, hasValidProof } from "@/lib/tfa";
import { BrandLockup, BrandMark } from "@/components/brand";
import { Avatar, Progress } from "@/components/ui/painel";
import { useApi, type DashboardData } from "@/hooks/use-painel";

type Item = { href: string; label: string; icon: ComponentType<{ className?: string }>; adminOnly?: boolean; atalho?: string };
const GRUPOS: { titulo: string; itens: Item[] }[] = [
  { titulo: "Converter", itens: [
    { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
    { href: "/dashboard/nova-conversao", label: "Nova conversão", icon: FilePlus2, atalho: "N" },
    { href: "/dashboard/historico", label: "Histórico", icon: History },
    { href: "/dashboard/downloads", label: "Downloads", icon: Download },
  ] },
  { titulo: "Organizar", itens: [
    { href: "/dashboard/analise", label: "Análise", icon: ChartColumn },
    { href: "/dashboard/regras", label: "Regras de categoria", icon: Tags },
  ] },
  { titulo: "Conta", itens: [
    { href: "/dashboard/assinatura", label: "Assinatura", icon: CreditCard },
    { href: "/dashboard/perfil", label: "Perfil", icon: UserRound },
    { href: "/dashboard/suporte", label: "Suporte", icon: LifeBuoy },
    { href: "/dashboard/admin", label: "Administração", icon: ShieldCheck, adminOnly: true },
  ] },
];
const TODOS = GRUPOS.flatMap((g) => g.itens);

function tituloDa(path: string) {
  if (path.startsWith("/dashboard/resultado")) return "Resultado da conversão";
  const it = [...TODOS].sort((a, b) => b.href.length - a.href.length).find((i) => path === i.href || path.startsWith(i.href + "/"));
  return it?.label || "Painel";
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [recolhido, setRecolhido] = useState(false);
  const [busca, setBusca] = useState(false);
  const { user, loading, isAdmin, sub, signOut } = useAuth();

  useEffect(() => { try { setRecolhido(localStorage.getItem("bankflow-sidebar-collapsed") === "1"); } catch {} }, []);
  const alternar = () => setRecolhido((c) => { try { localStorage.setItem("bankflow-sidebar-collapsed", c ? "0" : "1"); } catch {} return !c; });

  useEffect(() => { if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(pathname)); }, [loading, user, router, pathname]);
  useEffect(() => { setAberto(false); }, [pathname]);

  // atalhos: Ctrl/⌘+K busca, "n" nova conversão
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setBusca((b) => !b); }
      const alvo = e.target as HTMLElement;
      if (e.key === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(alvo.tagName) && !alvo.isContentEditable) router.push("/dashboard/nova-conversao");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const needs2fa = !!user && isAdminEmail(user.email) && !hasValidProof();
  // O destino vem da rota do painel (usePathname), não de window.location: logo após o login
  // o navegador ainda está em /login e o admin voltava para lá depois do código.
  useEffect(() => {
    if (!needs2fa || !user) return;
    const destino = pathname.startsWith("/dashboard") ? pathname + window.location.search : "/dashboard";
    window.location.replace(`/2fa?email=${encodeURIComponent(user.email || "")}&redirect=${encodeURIComponent(destino)}`);
  }, [needs2fa, user, pathname]);
  if (loading || !user || needs2fa) {
    return <div className="grid min-h-screen place-items-center bg-[#fff6ec]"><div className="size-8 animate-spin rounded-full border-2 border-[#ff4f01] border-t-transparent" /></div>;
  }

  const nome = (user.email || "").split("@")[0];
  const planLabel = isAdmin ? "Enterprise (admin)" : sub?.trial_active ? "Teste do Pro" : `Plano ${(sub?.plan as { name?: string })?.name || "Inicial"}`;
  const sair = async () => { await signOut(); router.push("/"); };

  return (
    <div className="min-h-screen bg-[#fff6ec] text-[#101010]">
      {aberto && <button type="button" aria-label="Fechar menu" onClick={() => setAberto(false)} className="fixed inset-0 z-40 bg-[#101010]/40 lg:hidden" />}

      <aside
        aria-label="Navegação do painel"
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-[#e6dccf] bg-[#f8eee2] transition-[transform,width] duration-300 lg:translate-x-0 ${recolhido ? "lg:w-[76px]" : "lg:w-[264px]"} ${aberto ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className={`flex h-16 shrink-0 items-center border-b border-[#e6dccf] px-4 ${recolhido ? "lg:justify-center lg:px-0" : "justify-between"}`}>
          <Link href="/dashboard" aria-label="BankFlow, visão geral" className="inline-flex">
            <span className={recolhido ? "hidden lg:inline" : "hidden"}><BrandMark className="h-6 w-auto" title="BankFlow" /></span>
            <span className={recolhido ? "lg:hidden" : ""}><BrandLockup /></span>
          </Link>
          <button type="button" onClick={() => setAberto(false)} aria-label="Fechar menu" className="grid size-9 place-items-center rounded-full hover:bg-[#efe2d2] lg:hidden"><X className="size-5" /></button>
        </div>

        <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          {GRUPOS.map((g) => {
            const itens = g.itens.filter((i) => !i.adminOnly || isAdmin);
            return (
              <div key={g.titulo} className="mb-5">
                <p className={`mb-1.5 px-3 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#8a8073] ${recolhido ? "lg:sr-only" : ""}`}>{g.titulo}</p>
                <ul className="flex flex-col gap-0.5">
                  {itens.map((it) => {
                    const ativo = it.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(it.href) || (it.href === "/dashboard/historico" && pathname.startsWith("/dashboard/resultado"));
                    const Icon = it.icon;
                    return (
                      <li key={it.href}>
                        <Link
                          href={it.href}
                          title={recolhido ? it.label : undefined}
                          aria-current={ativo ? "page" : undefined}
                          className={`flex h-10 items-center gap-3 rounded-full px-3 text-[14.5px] font-semibold transition ${recolhido ? "lg:justify-center lg:px-0" : ""} ${ativo ? "bg-[#101010] text-white" : "text-[#3a3a40] hover:bg-[#efe2d2] hover:text-[#101010]"}`}
                        >
                          <Icon className={`size-[18px] shrink-0 ${ativo ? "text-[#ff4f01]" : ""}`} />
                          <span className={recolhido ? "lg:sr-only" : ""}>{it.label}</span>
                          {it.atalho && <kbd className={`ml-auto rounded-md border px-1.5 text-[11px] font-semibold ${ativo ? "border-white/25 text-white/70" : "border-[#d9cfc3] text-[#8a8073]"} ${recolhido ? "lg:hidden" : ""}`}>{it.atalho}</kbd>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className={`shrink-0 border-t border-[#e6dccf] p-3 ${recolhido ? "lg:hidden" : ""}`}>
          <UsoMini />
          <Link href="/" className="mt-2 flex h-9 items-center gap-2 rounded-full px-3 text-[13.5px] font-semibold text-[#3a3a40] hover:bg-[#efe2d2]"><House className="size-4" /> Voltar ao site</Link>
        </div>
      </aside>

      <div className={`flex min-h-screen min-w-0 flex-col transition-[padding] duration-300 ${recolhido ? "lg:pl-[76px]" : "lg:pl-[264px]"}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-[#e6dccf] bg-[#fff6ec]/95 px-3 backdrop-blur sm:gap-3 sm:px-6">
          <button type="button" onClick={() => (window.matchMedia("(min-width: 1024px)").matches ? alternar() : setAberto(true))} aria-label="Mostrar ou esconder o menu" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-[#f1e6d8]">
            <PanelLeft className="size-5" />
          </button>
          <span className="hidden h-5 w-px bg-[#e6dccf] sm:block" />
          <h1 className="min-w-0 truncate font-display text-[17px] font-semibold sm:text-[18px]">
            {pathname === "/dashboard" ? `Olá, ${nome}` : tituloDa(pathname)}
          </h1>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" onClick={() => setBusca(true)} aria-label="Buscar (Ctrl+K)" className="flex h-9 items-center gap-2 rounded-full px-2.5 text-[13.5px] text-[#5b5b63] hover:bg-[#f1e6d8] md:w-56 md:border md:border-[#d9cfc3] md:bg-[#fffdf9] md:px-3">
              <Search className="size-[18px] shrink-0 text-[#101010] md:size-4 md:text-[#8a8073]" />
              <span className="hidden md:inline">Buscar no painel</span>
              <kbd className="ml-auto hidden rounded-md border border-[#d9cfc3] px-1.5 text-[11px] font-semibold text-[#8a8073] md:inline">Ctrl K</kbd>
            </button>
            <Sino />
            <MenuConta nome={nome} email={user.email || ""} plano={planLabel} sair={sair} />
          </div>
        </header>

        <main className="flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1240px]">{children}</div>
        </main>
      </div>

      {busca && <PaletaBusca fechar={() => setBusca(false)} isAdmin={isAdmin} />}
    </div>
  );
}

function UsoMini() {
  const { data } = useApi<DashboardData>("/api/dashboard");
  if (!data) return <div className="h-[74px]" />;
  const lim = data.pages_limit;
  const pct = lim === -1 ? 0 : (data.pages_used / Math.max(1, lim)) * 100;
  return (
    <Link href="/dashboard/assinatura" className="block rounded-2xl border border-[#e6dccf] bg-[#fffdf9] p-3 hover:border-[#101010]">
      <div className="flex items-center justify-between text-[12.5px]">
        <span className="font-semibold">{data.plan_name}</span>
        <span className="tabular-nums text-[#5b5b63]">{data.pages_used}/{lim === -1 ? "sem limite" : lim} pág.</span>
      </div>
      <div className="mt-2"><Progress value={lim === -1 ? 4 : pct} label="Páginas usadas no mês" tom={pct >= 90 ? "vermelho" : "laranja"} /></div>
    </Link>
  );
}

type Aviso = { id: string; titulo: string; texto: string; href: string; tom: "alerta" | "ok" };
function avisosDe(d: DashboardData | null): Aviso[] {
  if (!d) return [];
  const out: Aviso[] = [];
  const pct = (u: number, l: number) => (l === -1 ? 0 : (u / Math.max(1, l)) * 100);
  if (pct(d.pages_used, d.pages_limit) >= 80) out.push({ id: "pag", titulo: "Páginas do mês quase no fim", texto: `Você usou ${d.pages_used} de ${d.pages_limit} páginas.`, href: "/dashboard/assinatura", tom: "alerta" });
  if (pct(d.conversions_month, d.conversions_limit) >= 80) out.push({ id: "conv", titulo: "Conversões do mês quase no fim", texto: `${d.conversions_month} de ${d.conversions_limit} conversões usadas.`, href: "/dashboard/assinatura", tom: "alerta" });
  if (d.trial_ends_at) {
    const dias = Math.ceil((new Date(d.trial_ends_at).getTime() - Date.now()) / 86_400_000);
    if (dias <= 3) out.push({ id: "trial", titulo: `O teste do Pro termina em ${dias} dia${dias === 1 ? "" : "s"}`, texto: "Escolha um plano para não perder o acesso.", href: "/dashboard/assinatura", tom: "alerta" });
  }
  for (const c of d.recent.filter((r) => r.status === "error").slice(0, 3)) out.push({ id: c.id, titulo: "Uma conversão falhou", texto: `${c.file_name}: ${c.error || "não reconhecemos lançamentos"}`, href: `/dashboard/resultado?id=${c.id}`, tom: "alerta" });
  for (const c of d.recent.filter((r) => r.status === "done").slice(0, 3)) out.push({ id: c.id + "ok", titulo: "Planilha pronta", texto: `${c.file_name}: ${c.tx_count} lançamentos`, href: `/dashboard/resultado?id=${c.id}`, tom: "ok" });
  return out;
}

function useFora(ref: React.RefObject<HTMLElement | null>, fechar: () => void, ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    const fn = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) fechar(); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") fechar(); };
    document.addEventListener("mousedown", fn); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", fn); document.removeEventListener("keydown", esc); };
  }, [ref, fechar, ativo]);
}

function Sino() {
  const { data } = useApi<DashboardData>("/api/dashboard");
  const [aberto, setAberto] = useState(false);
  const [vistos, setVistos] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  useFora(ref, () => setAberto(false), aberto);
  useEffect(() => { try { setVistos(JSON.parse(localStorage.getItem("bankflow-avisos-vistos") || "[]")); } catch {} }, []);
  const avisos = avisosDe(data);
  const novos = avisos.filter((a) => !vistos.includes(a.id)).length;
  const abrir = () => {
    setAberto((a) => !a);
    const ids = avisos.map((a) => a.id);
    setVistos(ids);
    try { localStorage.setItem("bankflow-avisos-vistos", JSON.stringify(ids)); } catch {}
  };
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={abrir} aria-label={`Avisos${novos ? `, ${novos} novos` : ""}`} aria-expanded={aberto} className="relative grid size-9 place-items-center rounded-full hover:bg-[#f1e6d8]">
        <Bell className="size-[18px]" />
        {novos > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-[#ff4f01] px-1 text-[10px] font-bold leading-4 text-[#101010]">{novos}</span>}
      </button>
      {aberto && (
        <div className="fixed inset-x-3 top-[68px] z-50 overflow-hidden rounded-2xl border border-[#101010] bg-[#fffdf9] shadow-[0_6px_0_0_#101010] sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-[360px]">
          <p className="border-b border-[#e6dccf] px-4 py-3 font-display text-[15px] font-semibold">Avisos</p>
          {avisos.length === 0 ? (
            <p className="px-4 py-8 text-center text-[13.5px] text-[#5b5b63]">Nada por aqui. Os avisos de limite, teste e conversões aparecem neste lugar.</p>
          ) : (
            <ul className="max-h-[60vh] divide-y divide-[#efe5d8] overflow-y-auto">
              {avisos.map((a) => (
                <li key={a.id}>
                  <Link href={a.href} onClick={() => setAberto(false)} className="flex gap-3 px-4 py-3 hover:bg-[#f8eee2]">
                    <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${a.tom === "alerta" ? "bg-[#ff4f01]/15 text-[#c2410c]" : "bg-[#0f7b55]/10 text-[#0f7b55]"}`}>
                      {a.tom === "alerta" ? <TriangleAlert className="size-4" /> : <CircleCheck className="size-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13.5px] font-semibold">{a.titulo}</span>
                      <span className="block truncate text-[12.5px] text-[#5b5b63]">{a.texto}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function MenuConta({ nome, email, plano, sair }: { nome: string; email: string; plano: string; sair: () => void }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useFora(ref, () => setAberto(false), aberto);
  return (
    <div ref={ref} className="relative ml-1">
      <button type="button" onClick={() => setAberto((a) => !a)} aria-label="Menu da conta" aria-expanded={aberto} className="rounded-full ring-offset-2 ring-offset-[#fff6ec] hover:ring-2 hover:ring-[#ff4f01]">
        <Avatar nome={nome} />
      </button>
      {aberto && (
        <div className="absolute right-0 top-11 z-50 w-64 overflow-hidden rounded-2xl border border-[#101010] bg-[#fffdf9] shadow-[0_6px_0_0_#101010]">
          <div className="border-b border-[#e6dccf] px-4 py-3">
            <p className="truncate text-[14px] font-semibold">{nome}</p>
            <p className="truncate text-[12.5px] text-[#5b5b63]">{email}</p>
            <p className="mt-1 text-[12px] font-semibold text-[#c2410c]">{plano}</p>
          </div>
          <Link href="/dashboard/perfil" onClick={() => setAberto(false)} className="flex items-center gap-2 px-4 py-2.5 text-[14px] hover:bg-[#f8eee2]"><UserRound className="size-4" /> Perfil</Link>
          <Link href="/dashboard/assinatura" onClick={() => setAberto(false)} className="flex items-center gap-2 px-4 py-2.5 text-[14px] hover:bg-[#f8eee2]"><CreditCard className="size-4" /> Assinatura</Link>
          <button type="button" onClick={sair} className="flex w-full items-center gap-2 border-t border-[#e6dccf] px-4 py-2.5 text-left text-[14px] font-semibold text-[#c8283a] hover:bg-[#f8eee2]"><LogOut className="size-4" /> Sair</button>
        </div>
      )}
    </div>
  );
}

type ConvLista = { conversions: { id: string; file_name: string; bank: string | null; status: string; tx_count: number; created_at: string }[] };
function PaletaBusca({ fechar, isAdmin }: { fechar: () => void; isAdmin: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const { data } = useApi<ConvLista>("/api/conversions");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const resultados = useMemo(() => {
    const t = q.trim().toLowerCase();
    const paginas = TODOS.filter((i) => !i.adminOnly || isAdmin).filter((i) => !t || i.label.toLowerCase().includes(t)).map((i) => ({ key: i.href, label: i.label, sub: "Página", href: i.href, icon: i.icon }));
    const convs = (data?.conversions || []).filter((c) => !t || c.file_name.toLowerCase().includes(t) || (c.bank || "").toLowerCase().includes(t)).slice(0, t ? 8 : 4)
      .map((c) => ({ key: c.id, label: c.file_name, sub: `${c.bank || "Extrato"} · ${c.tx_count} lançamentos`, href: `/dashboard/resultado?id=${c.id}`, icon: c.status === "processing" ? Clock : FileText }));
    return [...paginas, ...convs];
  }, [q, data, isAdmin]);

  const ir = (href: string) => { fechar(); router.push(href); };
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-[#101010]/45 px-3 pt-[12vh]" onMouseDown={(e) => { if (e.target === e.currentTarget) fechar(); }} role="dialog" aria-modal="true" aria-label="Buscar no painel">
      <div className="w-full max-w-[560px] overflow-hidden rounded-2xl border border-[#101010] bg-[#fffdf9] shadow-[0_8px_0_0_#101010]">
        <div className="flex items-center gap-3 border-b border-[#e6dccf] px-4">
          <Search className="size-5 text-[#8a8073]" />
          <input
            ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === "Escape") fechar();
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(resultados.length - 1, s + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              if (e.key === "Enter" && resultados[sel]) ir(resultados[sel].href);
            }}
            placeholder="Páginas, arquivos ou bancos"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#8a8073]"
          />
          <kbd className="rounded-md border border-[#d9cfc3] px-1.5 text-[11px] font-semibold text-[#8a8073]">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {resultados.length === 0 && <li className="px-3 py-8 text-center text-[14px] text-[#5b5b63]">Nada encontrado para “{q}”.</li>}
          {resultados.map((r, i) => {
            const Icon = r.icon;
            return (
              <li key={r.key}>
                <button type="button" onMouseEnter={() => setSel(i)} onClick={() => ir(r.href)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === sel ? "bg-[#101010] text-white" : ""}`}>
                  <Icon className={`size-4 shrink-0 ${i === sel ? "text-[#ff4f01]" : "text-[#8a8073]"}`} />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{r.label}</span>
                  <span className={`shrink-0 text-[12px] ${i === sel ? "text-white/60" : "text-[#8a8073]"}`}>{r.sub}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
