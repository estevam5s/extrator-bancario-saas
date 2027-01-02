"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Mail, MessageCircle, BookOpen, LifeBuoy, Clock, CheckCircle2, Send, ChevronDown } from "lucide-react";

const CHANNELS = [
  { icon: Mail, title: "E-mail", desc: "Resposta em até 24h úteis.", detail: "suporte@bankflow.com.br", href: "mailto:suporte@bankflow.com.br" },
  { icon: MessageCircle, title: "WhatsApp", desc: "Atendimento rápido em horário comercial.", detail: "Abrir conversa", href: "https://wa.me/5548988338777?text=Ol%C3%A1%2C%20preciso%20de%20ajuda%20com%20o%20BankFlow" },
  { icon: BookOpen, title: "Base de conhecimento", desc: "Guias de conversão, exportação e API.", detail: "Explorar artigos", href: "#faq" },
];

const FAQ = [
  { q: "Meu PDF trava no processamento. O que fazer?", a: "PDFs escaneados (imagem) usam IA e podem demorar mais. Se passar de alguns minutos, tente um PDF menor ou com menos páginas. Extratos em PDF de texto (não digitalizado) convertem quase instantaneamente." },
  { q: "Quais formatos posso enviar?", a: "PDF, CSV e OFX em todos os planos. A entrada por imagem (extrato escaneado) está disponível a partir do plano Pro." },
  { q: "Como exporto para Excel, OFX ou QIF?", a: "Após a conversão, na tela de resultado e em Downloads você escolhe o formato. CSV está em todos os planos; Excel a partir do Starter; OFX e QIF a partir do Pro." },
  { q: "As transações vieram incompletas.", a: "Reprocessar costuma resolver: a extração por IA melhora com imagens mais nítidas. Se persistir, envie o extrato pelo e-mail de suporte que analisamos o layout." },
  { q: "Como faço upgrade ou cancelo?", a: "Em Assinatura você troca de plano a qualquer momento; a cobrança é proporcional. O cancelamento mantém o acesso até o fim do período pago." },
  { q: "Tenho uma API? Como integro?", a: "Sim, a partir do plano Pro. Gere sua chave e consulte a documentação da API; o Enterprise inclui webhooks e endpoints ampliados." },
];

export default function SuportePage() {
  const { sub } = useAuth();
  const email = (sub as { email?: string })?.email || "";
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Dúvida");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState<number | null>(0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // abre o cliente de e-mail com o chamado pré-preenchido (sem depender de backend)
    const body = `Categoria: ${category}\nConta: ${email}\n\n${message}`;
    window.location.href = `mailto:suporte@bankflow.com.br?subject=${encodeURIComponent(`[${category}] ${subject}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-[28px] font-semibold tracking-[-0.6px] sm:text-[32px]">Suporte</h1>
        <p className="mt-1 text-[15px] text-[#5b5b63]">Estamos aqui para ajudar. Escolha um canal ou abra um chamado.</p>
      </div>

      {/* SLA / status */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Clock, label: "Tempo médio de resposta", value: "< 24h" },
          { icon: CheckCircle2, label: "Satisfação", value: "98%" },
          { icon: LifeBuoy, label: "Disponibilidade", value: "Seg. a sex., das 9h às 18h" },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-3 rounded-2xl border border-[#e6dccf] bg-[#fffdf9] p-5">
            <span className="grid size-11 place-items-center rounded-xl bg-[#c2410c]/10 text-[#c2410c]"><s.icon className="size-5" /></span>
            <div><p className="text-[13px] text-[#5b5b63]">{s.label}</p><p className="text-[18px] font-semibold text-[#101010]">{s.value}</p></div>
          </div>
        ))}
      </div>

      {/* canais */}
      <div className="grid gap-4 lg:grid-cols-3">
        {CHANNELS.map((c) => (
          <a key={c.title} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
            className="group rounded-2xl border border-[#e6dccf] bg-[#fffdf9] p-6 transition-all hover:-translate-y-0.5 hover:border-[#c2410c]/40 hover:shadow-md">
            <span className="grid size-12 place-items-center rounded-xl bg-[#c2410c]/10 text-[#c2410c]"><c.icon className="size-6" /></span>
            <h2 className="mt-5 text-[19px] font-medium text-[#101010]">{c.title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#5b5b63]">{c.desc}</p>
            <p className="mt-4 text-[14px] font-semibold text-[#c2410c] group-hover:underline">{c.detail} →</p>
          </a>
        ))}
      </div>

      {/* abrir chamado + FAQ */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* form */}
        <div className="rounded-2xl border border-[#e6dccf] bg-[#fffdf9] p-6">
          <h2 className="text-[20px] font-medium text-[#101010]">Abrir um chamado</h2>
          <p className="mt-1 text-[14px] text-[#5b5b63]">Descreva sua solicitação e enviaremos por e-mail com histórico.</p>
          {sent ? (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-[#0f7b55]/25 bg-[#0f7b55]/10 px-4 py-3 text-[14px] text-[#0f7b55]">
              <CheckCircle2 className="size-4" /> Abrimos seu e-mail com o chamado pré-preenchido. É só enviar!
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 rounded-xl border border-[#e6dccf] bg-[#fffdf9] px-3 text-[14px] outline-none focus:border-[#c2410c]">
                  {["Dúvida", "Problema técnico", "Cobrança", "Sugestão", "Outro"].map((o) => <option key={o}>{o}</option>)}
                </select>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} required placeholder="Assunto" className="h-11 rounded-xl border border-[#e6dccf] px-3 text-[14px] outline-none focus:border-[#c2410c]" />
              </div>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={5} placeholder="Descreva sua solicitação…" className="w-full resize-none rounded-xl border border-[#e6dccf] px-3 py-2.5 text-[14px] outline-none focus:border-[#c2410c]" />
              <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-[#c2410c] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#9a3412]">
                <Send className="size-4" /> Enviar chamado
              </button>
            </form>
          )}
        </div>

        {/* FAQ */}
        <div id="faq" className="rounded-2xl border border-[#e6dccf] bg-[#fffdf9] p-6">
          <h2 className="text-[20px] font-medium text-[#101010]">Perguntas frequentes</h2>
          <div className="mt-4 divide-y divide-[#eef0f2]">
            {FAQ.map((f, i) => (
              <div key={f.q} className="py-1">
                <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 py-3 text-left">
                  <span className="text-[14px] font-medium text-[#26292c]">{f.q}</span>
                  <ChevronDown className={`size-4 shrink-0 text-[#8a939b] transition-transform ${open === i ? "rotate-180" : ""}`} />
                </button>
                {open === i && <p className="pb-3 text-[13.5px] leading-relaxed text-[#5b5b63]">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
