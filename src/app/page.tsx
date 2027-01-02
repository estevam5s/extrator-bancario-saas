import { ArrowUpRight, FileUp, Cog, Download, FileSpreadsheet, ScanText, Landmark, Tags, Scale, History, Layers, Plug, ShieldCheck, Check, Plus } from "lucide-react";
import AnimateOnScroll from "@/components/animate-on-scroll";
import { SiteHeader } from "@/components/landing/site-header";
import { ScrollFX } from "@/components/landing/scroll-fx";
import { BrandLockup, BrandMark } from "@/components/brand";
import { createAdminClient } from "@/lib/supabase";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata = { alternates: { canonical: "/" } };

// Os planos vêm da tabela app_plans (a mesma do checkout); a página se refaz a cada hora.
export const revalidate = 3600;

type Plano = { slug: string; name: string; description: string; price_month: number; price_year: number; features: string[]; highlighted: boolean };

// Cópia de segurança dos planos, igual à tabela em 20/12/2026, usada se o banco não responder no build.
const PLANOS_RESERVA: Plano[] = [
  { slug: "inicial", name: "Inicial", description: "Testar / uso pessoal", price_month: 0, price_year: 0, highlighted: false, features: ["10 páginas/mês", "5 conversões/mês", "Entrada: PDF, CSV, OFX", "Exportar CSV", "Data, descrição e valor", "Histórico de 30 dias"] },
  { slug: "starter", name: "Starter", description: "Autônomo / MEI", price_month: 2900, price_year: 27800, highlighted: false, features: ["150 páginas/mês", "Conversões ilimitadas", "Exportar CSV + Excel", "Categorização automática", "Detecção de saldo e tipo", "Histórico de 12 meses"] },
  { slug: "pro", name: "Pro", description: "Contador / PME", price_month: 7900, price_year: 75800, highlighted: true, features: ["800 páginas/mês", "Exportar CSV, Excel, OFX e QIF", "Conversão em lote", "Regras de categorização", "API de integração", "Mesclar extratos", "3 usuários"] },
  { slug: "enterprise", name: "Enterprise", description: "Escritório de contabilidade", price_month: 24900, price_year: 239000, highlighted: false, features: ["Páginas ilimitadas", "Usuários ilimitados", "Marca própria (white-label)", "SSO e auditoria", "Webhooks e API ampliada", "Retenção configurável", "Gerente dedicado (SLA)"] },
];

async function carregarPlanos(): Promise<Plano[]> {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return PLANOS_RESERVA;
    const { data } = await createAdminClient().from("app_plans").select("slug,name,description,price_month,price_year,features,highlighted").order("sort_order");
    return data && data.length ? (data as Plano[]) : PLANOS_RESERVA;
  } catch {
    return PLANOS_RESERVA;
  }
}

const reais = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 0 });

const BANCOS = ["Itaú", "Bradesco", "Nubank", "Banco do Brasil", "Caixa", "Santander", "Inter", "C6 Bank", "BTG", "Mercado Pago", "PicPay", "PagBank", "Sicoob", "Sicredi", "Safra", "Banco Original"];

const PASSOS = [
  { n: "01", icone: FileUp, titulo: "Envie o extrato", texto: "Arraste o PDF que o banco te deu. CSV e OFX também entram, e no plano Pro, foto ou imagem do extrato." },
  { n: "02", icone: Cog, titulo: "O BankFlow lê as linhas", texto: "Identifica o banco, separa data, descrição, valor e saldo, e marca o que é entrada e o que é saída." },
  { n: "03", icone: Download, titulo: "Baixe a planilha", texto: "Excel, CSV, OFX ou QIF, conforme o plano. Tudo fica no histórico para baixar de novo depois." },
];

const RECURSOS = [
  { icone: Landmark, titulo: "Banco detectado sozinho", texto: "Você não escolhe o banco numa lista: o layout do extrato diz de onde ele veio." },
  { icone: Scale, titulo: "Saldo e tipo de lançamento", texto: "Crédito e débito separados, com o saldo de cada linha quando o extrato traz." },
  { icone: Tags, titulo: "Categorias e regras", texto: "Categorização automática e, no Pro, regras suas para nomear os lançamentos repetidos." },
  { icone: Layers, titulo: "Lote e extratos mesclados", texto: "Vários arquivos de uma vez e meses diferentes juntos numa planilha só (plano Pro)." },
  { icone: History, titulo: "Histórico das conversões", texto: "Cada conversão fica guardada para baixar de novo: 30 dias no Inicial, 12 meses no Starter." },
  { icone: Plug, titulo: "API de integração", texto: "Mande extratos e receba os lançamentos direto no seu sistema, a partir do plano Pro." },
];

const PERGUNTAS = [
  { p: "Quais arquivos posso enviar?", r: "PDF do extrato, CSV e OFX em todos os planos. Foto ou imagem do extrato entra a partir do plano Pro." },
  { p: "Em quais formatos recebo a planilha?", r: "CSV no Inicial; CSV e Excel no Starter; CSV, Excel, OFX e QIF no Pro e no Enterprise. OFX e QIF servem para importar em sistemas de contabilidade e de conciliação." },
  { p: "Funciona com o meu banco?", r: "O BankFlow reconhece os layouts dos principais bancos brasileiros, como Itaú, Bradesco, Nubank, Banco do Brasil, Caixa, Santander, Inter e C6. Quando o layout não é conhecido, a leitura usa um modelo de IA para encontrar as linhas." },
  { p: "O BankFlow acessa minha conta no banco?", r: "Não. Ele só lê o arquivo que você mesmo envia. Não há conexão com o banco nem open banking, e os dados de cada conta ficam isolados." },
  { p: "Como funciona o teste e o reembolso?", r: "Os planos pagos têm 7 dias de teste. Se assinar e não gostar, o reembolso pode ser pedido em até 7 dias." },
  { p: "Posso cancelar quando quiser?", r: "Sim, pelo próprio painel, sem fidelidade. O acesso continua até o fim do período já pago." },
];

export default async function Home() {
  const planos = await carregarPlanos();

  return (
    <main id="topo" className="bg-creme text-tinta">
      <ScrollFX />
      <SiteHeader />

      {/* ───────── Abertura ───────── */}
      <section className="relative overflow-hidden">
        <Rabiscos />
        <div className="relative mx-auto max-w-[1320px] px-5 pb-20 pt-14 text-center sm:px-8 lg:pb-28 lg:pt-24">
          <span className="hero-enter hero-enter-title bf-etiqueta">
            <ShieldCheck className="size-4 text-laranja-forte" strokeWidth={2.5} />
            7 dias de teste nos planos pagos
          </span>
          <h1 className="hero-enter hero-enter-title font-display mx-auto mt-8 max-w-[1080px] text-[clamp(44px,8.2vw,104px)] font-semibold leading-[0.98] tracking-[-0.045em]">
            Do extrato em PDF à planilha{" "}
            <span className="bf-rabisco">
              pronta
              <svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 22C60 8 150 4 296 14" fill="none" stroke="#ff4f01" strokeWidth="9" strokeLinecap="round" />
              </svg>
            </span>
            .
          </h1>
          <p className="hero-enter hero-enter-subtitle mx-auto mt-8 max-w-[760px] text-[clamp(18px,2vw,22px)] leading-[1.5] text-cinza-texto">
            Envie o extrato do banco e baixe uma planilha com data, descrição, valor e saldo em colunas. Excel, CSV, OFX ou QIF, sem digitar linha por linha.
          </p>
          <div className="hero-enter hero-enter-actions mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a href="#planos" className="bf-btn bf-btn-laranja w-full sm:w-auto">Ver os planos</a>
            <a href="/login" className="bf-btn bf-btn-tinta w-full sm:w-auto">Entrar no painel</a>
          </div>
        </div>
      </section>

      {/* ───────── Antes e depois ───────── */}
      <section aria-labelledby="antes-depois" className="px-3 sm:px-5">
        <div className="mx-auto max-w-[1320px] rounded-[36px] bg-tinta px-5 py-14 text-creme sm:px-10 lg:px-16 lg:py-20">
          <h2 id="antes-depois" className="font-display mx-auto max-w-[900px] text-center text-[clamp(28px,3.6vw,46px)] font-medium leading-[1.2] tracking-[-0.02em]">
            Você manda o PDF que o banco gerou. <span className="text-laranja">O BankFlow devolve as mesmas linhas, já em colunas,</span> prontas para a conciliação.
          </h2>
          <AnimateOnScroll className="mt-12 grid items-center gap-6 lg:grid-cols-[1fr_auto_1.15fr]" stagger={120}>
            <ExtratoExemplo />
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-laranja text-tinta" aria-hidden="true">
              <ArrowUpRight className="size-7 rotate-[135deg] lg:rotate-45" strokeWidth={2.5} />
            </div>
            <PlanilhaExemplo />
          </AnimateOnScroll>
          <p className="mt-6 text-center text-sm text-creme/55">Ilustração com lançamentos fictícios.</p>
        </div>
      </section>

      {/* ───────── Bancos ───────── */}
      <section aria-labelledby="bancos" className="py-16 lg:py-20">
        <h2 id="bancos" className="text-center text-[13px] font-bold uppercase tracking-[0.32em] text-tinta/70">
          Layouts reconhecidos de bancos brasileiros
        </h2>
        <div className="bf-faixa mt-8 overflow-hidden">
          <div className="bf-faixa-trilho">
            {[...BANCOS, ...BANCOS].map((b, i) => (
              <span key={i} className="font-display flex items-center gap-6 px-6 text-[clamp(24px,3vw,36px)] font-semibold tracking-[-0.02em] text-tinta/80" aria-hidden={i >= BANCOS.length}>
                {b}
                <span className="size-2.5 rounded-full bg-laranja" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Como funciona ───────── */}
      <section id="como-funciona" className="scroll-mt-24 py-16 lg:py-24">
        <Cabecalho etiqueta="Como funciona" titulo="Envie. Confira. Baixe." texto="Três passos, do arquivo do banco à planilha aberta no seu computador." />
        <AnimateOnScroll className="relative mx-auto mt-16 grid max-w-[1320px] gap-12 px-5 sm:px-8 md:grid-cols-3 md:gap-8" stagger={140}>
          {PASSOS.map((p, i) => (
            <div key={p.n} className="relative text-center">
              {i < PASSOS.length - 1 && <SetaCurva invertida={i === 1} />}
              <div className="relative mx-auto grid size-[92px] place-items-center rounded-full border border-linha bg-[#fffaf4]">
                <p.icone className="size-8" strokeWidth={1.8} />
                <span className="absolute -right-2 -top-2 grid size-10 place-items-center rounded-full bg-laranja text-[15px] font-bold text-tinta">{p.n}</span>
              </div>
              <h3 className="font-display mt-7 text-[28px] font-semibold tracking-[-0.02em]">{p.titulo}</h3>
              <p className="mx-auto mt-3 max-w-[360px] text-[17px] leading-[1.6] text-cinza-texto">{p.texto}</p>
            </div>
          ))}
        </AnimateOnScroll>
      </section>

      {/* ───────── Formatos ───────── */}
      <section id="formatos" className="scroll-mt-24 py-16 lg:py-24">
        <Cabecalho etiqueta="Formatos" titulo="Entra extrato, sai planilha" texto="O que você pode enviar e o que pode baixar, sem precisar converter nada antes." />
        <AnimateOnScroll className="mx-auto mt-14 grid max-w-[1320px] gap-6 px-5 sm:px-8 lg:grid-cols-[1.35fr_1fr]" stagger={120}>
          <article className="bf-cartao overflow-hidden p-7 sm:p-10">
            <h3 className="font-display text-[30px] font-semibold tracking-[-0.02em]">Para importar em qualquer sistema</h3>
            <p className="mt-3 max-w-[520px] text-[17px] leading-[1.6] text-cinza-texto">
              Excel para quem trabalha na planilha. OFX e QIF para importar direto no sistema de contabilidade ou de conciliação bancária.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { f: "XLSX", d: "Excel" },
                { f: "CSV", d: "Qualquer planilha" },
                { f: "OFX", d: "Conciliação" },
                { f: "QIF", d: "Finanças pessoais" },
              ].map((x, i) => (
                <div key={x.f} className={`rounded-2xl p-4 ${i === 0 ? "bg-laranja text-tinta" : "bg-tinta text-creme"}`}>
                  <FileSpreadsheet className="size-6" strokeWidth={1.8} />
                  <p className="font-display mt-6 text-[26px] font-bold leading-none">{x.f}</p>
                  <p className={`mt-1 text-[13px] ${i === 0 ? "text-tinta/75" : "text-creme/65"}`}>{x.d}</p>
                </div>
              ))}
            </div>
          </article>
          <div className="grid gap-6">
            <article className="bf-cartao p-7 sm:p-9">
              <ScanText className="size-8 text-laranja-forte" strokeWidth={1.8} />
              <h3 className="font-display mt-5 text-[26px] font-semibold tracking-[-0.02em]">PDF, CSV, OFX e imagem</h3>
              <p className="mt-2 text-[16px] leading-[1.6] text-cinza-texto">O PDF do internet banking é o caso mais comum. Foto do extrato entra a partir do plano Pro.</p>
            </article>
            <article className="bf-cartao bf-cartao-destaque p-7 sm:p-9">
              <ShieldCheck className="size-8 text-laranja-forte" strokeWidth={1.8} />
              <h3 className="font-display mt-5 text-[26px] font-semibold tracking-[-0.02em]">Sem acesso ao seu banco</h3>
              <p className="mt-2 text-[16px] leading-[1.6] text-cinza-texto">O BankFlow lê só o arquivo que você envia. Os dados de cada conta ficam separados, conforme a LGPD.</p>
            </article>
          </div>
        </AnimateOnScroll>
      </section>

      {/* ───────── Recursos ───────── */}
      <section id="recursos" className="scroll-mt-24 py-16 lg:py-24">
        <Cabecalho etiqueta="Recursos" titulo="O que vem em cada conversão" texto="Não é só copiar o texto do PDF: as linhas chegam organizadas para você usar." />
        <AnimateOnScroll className="mx-auto mt-14 grid max-w-[1180px] gap-x-12 px-5 sm:px-8 md:grid-cols-2" stagger={80}>
          {RECURSOS.map((r) => (
            <div key={r.titulo} className="flex gap-5 border-t border-linha py-8">
              <div className="grid size-12 shrink-0 place-items-center rounded-full bg-laranja/15 text-laranja-forte">
                <r.icone className="size-6" strokeWidth={2} />
              </div>
              <div>
                <h3 className="font-display text-[22px] font-semibold tracking-[-0.01em]">{r.titulo}</h3>
                <p className="mt-2 text-[16px] leading-[1.6] text-cinza-texto">{r.texto}</p>
              </div>
            </div>
          ))}
        </AnimateOnScroll>
      </section>

      {/* ───────── Planos ───────── */}
      <section id="planos" className="scroll-mt-24 py-16 lg:py-24">
        <Cabecalho etiqueta="Planos" titulo="Preço por uso, em reais" texto="Você paga pelas páginas convertidas no mês, nunca por armazenamento. No anual, 20% a menos." />
        <AnimateOnScroll className="mx-auto mt-14 grid max-w-[1320px] gap-5 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4" stagger={90}>
          {planos.map((p) => {
            const gratis = p.price_month === 0;
            return (
              <article key={p.slug} className={`relative flex flex-col rounded-[22px] border p-2.5 ${p.highlighted ? "border-laranja bg-[#fffaf4]" : "border-[#ddd2c5] bg-[#fffaf4]"}`}>
                {p.highlighted && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-tinta px-4 py-1.5 text-[12px] font-bold uppercase tracking-wider text-creme">Mais escolhido</span>
                )}
                <div className={`rounded-[16px] p-6 ${p.highlighted ? "bg-tinta text-creme" : "bg-creme-deep"}`}>
                  <h3 className="font-display text-[26px] font-semibold">{p.name}</h3>
                  <p className={`mt-1 text-[14px] ${p.highlighted ? "text-creme/70" : "text-cinza-texto"}`}>{p.description}</p>
                  <p className="font-display mt-6 text-[44px] font-bold leading-none tracking-[-0.03em]">
                    {gratis ? "Grátis" : reais(p.price_month)}
                    {!gratis && <span className={`ml-1 font-sans text-[15px] font-medium ${p.highlighted ? "text-creme/70" : "text-cinza-texto"}`}>/mês</span>}
                  </p>
                  <p className={`mt-2 text-[13px] ${p.highlighted ? "text-creme/70" : "text-cinza-texto"}`}>
                    {gratis ? "Para conhecer o BankFlow" : `ou ${reais(p.price_year)} por ano`}
                  </p>
                </div>
                <ul className="flex-1 space-y-3 px-4 py-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3 text-[15px] leading-snug">
                      <Check className="mt-0.5 size-4 shrink-0 text-laranja-forte" strokeWidth={3} />
                      {f}
                    </li>
                  ))}
                </ul>
                <a href={`/login?next=${encodeURIComponent("/dashboard/assinatura")}`} className={`bf-btn m-2 ${p.highlighted ? "bf-btn-laranja" : "bf-btn-tinta"}`}>
                  {gratis ? "Entrar" : `Assinar o ${p.name}`}
                </a>
              </article>
            );
          })}
        </AnimateOnScroll>
        <p className="mx-auto mt-8 max-w-[1320px] px-5 text-center text-[15px] text-cinza-texto sm:px-8">
          Planos pagos com 7 dias de teste e reembolso em até 7 dias. Pagamento processado pela Stripe.
        </p>
      </section>

      {/* ───────── Perguntas ───────── */}
      <section id="perguntas" className="scroll-mt-24 py-16 lg:py-24">
        <Cabecalho etiqueta="Perguntas" titulo="Perguntas frequentes" texto="O que costumam perguntar antes de converter o primeiro extrato." />
        <div className="mx-auto mt-14 grid max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-[400px_1fr] lg:gap-12">
          <aside className="flex flex-col items-center rounded-[28px] bg-tinta px-8 py-12 text-center text-creme lg:sticky lg:top-28 lg:self-start">
            <div className="grid size-28 place-items-center rounded-full bg-laranja">
              <BrandMark className="h-12 w-auto" corBico="#fff6ec" title="BankFlow" />
            </div>
            <h3 className="font-display mt-8 text-[30px] font-semibold leading-[1.15] tracking-[-0.02em]">Já usa o BankFlow e ficou com dúvida?</h3>
            <p className="mt-3 text-[16px] leading-[1.6] text-creme/70">Abra um chamado na área de suporte do painel.</p>
            <a href={`/login?next=${encodeURIComponent("/dashboard/suporte")}`} className="bf-btn bf-btn-laranja mt-8" style={{ boxShadow: "0 5px 0 0 #7a2a06" }}>
              Abrir um chamado
            </a>
          </aside>
          <div className="space-y-4">
            {PERGUNTAS.map((q) => (
              <details key={q.p} className="bf-faq group rounded-[18px] border border-[#ddd2c5] bg-[#fffaf4] open:border-tinta">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 sm:px-7">
                  <span className="font-display text-[20px] font-semibold leading-snug tracking-[-0.01em] sm:text-[22px]">{q.p}</span>
                  <span className="bf-faq-sinal grid size-9 shrink-0 place-items-center rounded-full bg-tinta text-creme transition">
                    <Plus className="size-4" strokeWidth={3} />
                  </span>
                </summary>
                <p className="px-6 pb-6 text-[16px] leading-[1.65] text-cinza-texto sm:px-7">{q.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Chamada final ───────── */}
      <section className="px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-[1100px] rounded-[32px] border border-[#ddd2c5] bg-[#fffaf4] px-6 py-14 text-center sm:px-12 lg:py-20">
          <h2 className="font-display mx-auto max-w-[860px] text-[clamp(38px,6vw,76px)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Pare de digitar extrato linha por linha.
          </h2>
          <p className="mx-auto mt-6 max-w-[640px] text-[18px] leading-[1.6] text-cinza-texto">
            Escolha um plano, envie o primeiro PDF e confira a planilha antes de pagar: são 7 dias de teste.
          </p>
          <a href="#planos" className="bf-btn bf-btn-laranja mt-10">Escolher um plano</a>
          <div className="mt-12 flex justify-center"><BrandLockup /></div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

function Cabecalho({ etiqueta, titulo, texto }: { etiqueta: string; titulo: string; texto: string }) {
  return (
    <div className="mx-auto max-w-[1000px] px-5 text-center sm:px-8">
      <span className="bf-etiqueta">
        <ArrowUpRight className="size-4 text-laranja-forte" strokeWidth={2.5} />
        {etiqueta}
      </span>
      <h2 className="font-display mt-6 text-[clamp(40px,6.4vw,80px)] font-semibold leading-[1.02] tracking-[-0.04em]">{titulo}</h2>
      <p className="mx-auto mt-5 max-w-[680px] text-[clamp(17px,1.8vw,20px)] leading-[1.55] text-cinza-texto">{texto}</p>
    </div>
  );
}

/** Desenhos soltos ao redor do título: linhas de planilha caindo à esquerda e um caminho tracejado com o pássaro à direita. */
function Rabiscos() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
      <svg className="absolute left-[2%] top-[34%] w-[170px]" viewBox="0 0 170 200">
        {[
          [10, 20, 70, -18], [60, 8, 54, 22], [14, 70, 62, 12], [86, 64, 50, -30],
          [30, 118, 74, 28], [98, 120, 46, -12], [18, 168, 58, -24], [80, 172, 64, 16],
        ].map(([x, y, w, r], i) => (
          <rect key={i} x={x} y={y} width={w} height="16" rx="8" fill="#ff4f01" transform={`rotate(${r} ${x + w / 2} ${y + 8})`} opacity={i % 3 === 0 ? 1 : 0.85} />
        ))}
      </svg>
      <svg className="absolute right-[3%] top-[44%] w-[260px]" viewBox="0 0 260 220" fill="none">
        <path d="M12 200C40 120 120 190 150 130S110 40 200 30" stroke="#101010" strokeWidth="2.5" strokeDasharray="8 9" strokeLinecap="round" />
        <g className="bf-flutua" style={{ transformOrigin: "214px 34px" }}>
          <g transform="translate(186 12) scale(0.26) translate(-14 -76)">
            <path fill="#101010" fillRule="evenodd" d="M18 176A96 96 0 0 1 210 176Z M61 128h58a7 7 0 0 1 0 14h-58a7 7 0 0 1 0-14Z M61 150h36a7 7 0 0 1 0 14h-36a7 7 0 0 1 0-14Z M166 112a9 9 0 1 0 0.01 0Z" />
            <path fill="#ff4f01" d="M192 122.6L236 148L192 173.4Z" />
          </g>
        </g>
      </svg>
    </div>
  );
}

function SetaCurva({ invertida }: { invertida: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 60" fill="none" className="absolute left-[calc(50%+70px)] top-6 hidden w-[calc(100%-140px)] md:block">
      <path d={invertida ? "M6 10C60 64 140 64 190 8" : "M6 50C60 -4 140 -4 190 50"} stroke="#9c9389" strokeWidth="2" strokeLinecap="round" />
      <path d={invertida ? "M176 6L191 7L188 22" : "M177 52L191 51L190 36"} stroke="#9c9389" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const LINHAS = [
  ["02/12", "PIX RECEBIDO JOAO S", "1.250,00", "C"],
  ["03/12", "PAG BOLETO ENERGIA", "-318,42", "D"],
  ["05/12", "TED ENVIADA FORNEC", "-2.100,00", "D"],
  ["08/12", "PIX RECEBIDO LOJA M", "640,90", "C"],
  ["10/12", "TARIFA PACOTE SERV", "-39,90", "D"],
];

function ExtratoExemplo() {
  return (
    <div className="rounded-[22px] bg-[#f4efe8] p-5 font-mono text-[12.5px] leading-[1.9] text-[#3d3a36] shadow-[0_20px_40px_-24px_rgba(0,0,0,.6)] sm:p-6">
      <div className="flex items-center justify-between border-b border-dashed border-[#c9c0b4] pb-2 font-sans text-[12px] font-semibold uppercase tracking-wider text-[#6d665e]">
        <span>extrato_dezembro.pdf</span>
        <span>pág. 1/3</span>
      </div>
      <p className="mt-2 text-[#8a8278]">EXTRATO CONTA CORRENTE  AG 0001  CC 12345-6</p>
      {LINHAS.map((l) => (
        <p key={l[1]} className="truncate">
          {l[0]}  {l[1].padEnd(22, " ")} {l[2]}
        </p>
      ))}
      <p className="text-[#8a8278]">SALDO EM 10/12 ............ 4.432,58</p>
    </div>
  );
}

function PlanilhaExemplo() {
  return (
    <div className="overflow-hidden rounded-[22px] bg-creme text-tinta shadow-[0_20px_40px_-24px_rgba(0,0,0,.6)]">
      <div className="flex items-center justify-between bg-laranja px-5 py-3 text-[13px] font-bold">
        <span>extrato_dezembro.xlsx</span>
        <span className="rounded-full bg-tinta px-3 py-1 text-[11px] text-creme">5 lançamentos</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-linha text-[12px] uppercase tracking-wider text-cinza-texto">
              <th className="px-4 py-2.5 font-semibold">Data</th>
              <th className="px-4 py-2.5 font-semibold">Descrição</th>
              <th className="px-4 py-2.5 text-right font-semibold">Valor</th>
              <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Tipo</th>
            </tr>
          </thead>
          <tbody>
            {LINHAS.map((l) => (
              <tr key={l[1]} className="border-b border-linha/70 last:border-0">
                <td className="whitespace-nowrap px-4 py-2.5 tabular-nums">{l[0]}<span className="hidden sm:inline">/2026</span></td>
                <td className="px-4 py-2.5">{l[1]}</td>
                <td className={`px-4 py-2.5 text-right font-semibold tabular-nums ${l[3] === "D" ? "text-[#b42318]" : "text-[#1b7a3e]"}`}>{l[2]}</td>
                <td className="hidden px-4 py-2.5 sm:table-cell">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${l[3] === "D" ? "bg-[#fde8e6] text-[#b42318]" : "bg-[#e3f4e8] text-[#1b7a3e]"}`}>
                    {l[3] === "D" ? "Débito" : "Crédito"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
