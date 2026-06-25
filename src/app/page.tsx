import AnimateOnScroll from "@/components/animate-on-scroll";
import CountUp from "@/components/count-up";
import Navbar from "@/components/navbar";

export default function Home() {
  const howItWorks = [
    {
      step: "01",
      title: "Upload",
      description:
        "Envie o PDF do seu extrato bancário em uma interface simples, rápida e segura.",
    },
    {
      step: "02",
      title: "Processamento",
      description:
        "Nossa engine identifica o banco, organiza lançamentos e estrutura os dados automaticamente.",
    },
    {
      step: "03",
      title: "Download",
      description:
        "Receba sua planilha em Excel ou CSV pronta para análise financeira, contábil e conciliação.",
    },
  ];

  const benefits = [
    {
      title: "Conversão instantânea",
      description:
        "Transforme PDFs em planilhas em segundos, sem etapas manuais ou retrabalho operacional.",
    },
    {
      title: "Compatível com diversos bancos",
      description:
        "Reconhecimento inteligente para diferentes layouts de extratos e instituições financeiras.",
    },
    {
      title: "Organização automática",
      description:
        "Datas, descrições, valores e saldos estruturados em colunas limpas e consistentes.",
    },
    {
      title: "Segurança",
      description:
        "Processamento em nuvem com fluxo protegido para manter seus documentos sob controle.",
    },
    {
      title: "Alta precisão",
      description:
        "Extração confiável para reduzir erros de digitação e acelerar rotinas financeiras críticas.",
    },
    {
      title: "Sem instalação",
      description:
        "Tudo funciona no navegador, sem plugins, sem software local e sem configuração complexa.",
    },
  ];

  const features = [
    "Upload de PDF",
    "Conversão para XLSX",
    "Conversão para CSV",
    "Histórico de conversões",
    "Download automático",
    "Processamento em nuvem",
    "Identificação automática do banco",
    "Resumo financeiro",
    "Relatórios",
  ];

  const plans = [
    {
      name: "Gratuito",
      price: "R$ 0",
      period: "",
      features: [
        "2 conversões por mês",
        "Até 10 páginas por arquivo",
        "Download em Excel",
        "Histórico por 30 dias",
      ],
      cta: "Começar grátis",
      featured: false,
    },
    {
      name: "Pro",
      price: "R$ 19,90",
      period: "/mês",
      features: [
        "100 conversões por mês",
        "PDFs ilimitados por arquivo",
        "Exportação em Excel e CSV",
        "Histórico ilimitado",
      ],
      cta: "Assinar Pro",
      featured: false,
    },
    {
      name: "Premium",
      price: "R$ 39,90",
      period: "/mês",
      features: [
        "Conversões ilimitadas",
        "Relatórios avançados",
        "Acesso à API",
        "Fila com prioridade",
      ],
      cta: "Escolher Premium",
      featured: true,
    },
    {
      name: "Enterprise",
      price: "Sob consulta",
      period: "",
      features: [
        "Multiusuários",
        "API completa",
        "White label",
        "SLA dedicado",
      ],
      cta: "Falar com vendas",
      featured: false,
    },
  ];

  const faqs = [
    {
      question: "Quais formatos de arquivo posso enviar?",
      answer:
        "Você pode enviar extratos bancários em PDF. Após o processamento, o BankFlow disponibiliza o download em XLSX e CSV conforme o plano contratado.",
    },
    {
      question: "O sistema funciona com qualquer banco?",
      answer:
        "O BankFlow reconhece automaticamente layouts de dezenas de bancos e continua expandindo a cobertura para novas instituições.",
    },
    {
      question: "Quanto tempo leva para converter um extrato?",
      answer:
        "Na maioria dos casos, o processamento leva menos de 30 segundos, dependendo do tamanho do arquivo e da complexidade do layout.",
    },
    {
      question: "Os dados ficam armazenados?",
      answer:
        "Sim, conforme o seu plano. O histórico pode ser mantido por 30 dias, de forma ilimitada ou com políticas personalizadas para contas Enterprise.",
    },
    {
      question: "Posso usar as planilhas para conciliação bancária?",
      answer:
        "Sim. As planilhas são estruturadas para facilitar análise financeira, conciliação, auditoria e importação em fluxos internos.",
    },
    {
      question: "Existe limite de páginas por arquivo?",
      answer:
        "O plano Gratuito possui limite de até 10 páginas por arquivo. Nos planos pagos, os PDFs podem ser processados sem essa restrição.",
    },
    {
      question: "Há integração via API?",
      answer:
        "Sim. Os planos Premium e Enterprise incluem acesso à API para automatizar envios, processamento e recuperação de arquivos convertidos.",
    },
    {
      question: "Preciso instalar algum programa?",
      answer:
        "Não. O BankFlow funciona 100% na nuvem e pode ser acessado diretamente pelo navegador em desktop, tablet ou celular.",
    },
  ];

  const footerColumns = [
    {
      title: "Produto",
      links: ["Funcionalidades", "Planos", "FAQ"],
    },
    {
      title: "Empresa",
      links: ["Sobre", "Segurança", "Contato"],
    },
    {
      title: "Recursos",
      links: ["API", "Ajuda", "Status"],
    },
  ];

  return (
    <main className="bg-white text-[#191c1f]">
      <Navbar>
        <nav>
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="interactive-link text-[24px] font-medium tracking-[-0.24px] text-[#494fdf]"
          >
            BankFlow
          </a>
          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#funcionalidades"
              className="interactive-link text-[16px] text-white/72"
            >
              Funcionalidades
            </a>
            <a href="#planos" className="interactive-link text-[16px] text-white/72">
              Planos
            </a>
            <a href="#faq" className="interactive-link text-[16px] text-white/72">
              FAQ
            </a>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href="/login"
              className="interactive-link hidden text-[16px] text-white/72 sm:block"
            >
              Entrar
            </a>
            <a
              href="/login?mode=signup"
              className="interactive-button inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-[16px] font-semibold tracking-[0.24px] text-black"
            >
              Começar Gratuitamente
            </a>
          </div>
        </div>
        </nav>
      </Navbar>

      <section id="top" className="bg-black">
        <div className="mx-auto grid max-w-[1200px] gap-14 px-5 py-[120px] sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] lg:px-8">
          <div className="flex flex-col justify-center">
            <h1 className="hero-enter hero-enter-title max-w-[820px] text-[clamp(48px,9vw,80px)] font-medium leading-[1] tracking-[-0.8px] text-white">
              Transforme extratos bancários em planilhas Excel em segundos
            </h1>
            <p className="hero-enter hero-enter-subtitle mt-8 max-w-[720px] text-[18px] leading-[1.56] tracking-[-0.09px] text-white/72">
              Faça upload do PDF e receba uma planilha organizada, pronta para
              análise financeira, contabilidade e conciliação bancária.
            </p>
            <div className="hero-enter hero-enter-actions mt-10 flex flex-col gap-4 sm:flex-row">
              <a
                href="/login?mode=signup"
                className="interactive-button inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-[20px] font-medium leading-[1.4] text-black"
              >
                Começar Gratuitamente
              </a>
              <a
                href="#como-funciona"
                className="interactive-button inline-flex h-12 items-center justify-center rounded-full border border-white bg-black px-7 text-[20px] font-medium leading-[1.4] text-white"
              >
                Ver Demonstração
              </a>
            </div>
          </div>

          <div className="hero-enter hero-enter-mockup rounded-[28px] border border-white/12 bg-[#16181a] p-6 sm:p-8">
            <div className="rounded-[20px] border border-white/12 bg-black p-5">
              <div className="flex items-center justify-between border-b border-white/12 pb-4">
                <div>
                  <p className="text-[14px] text-white/72">Fluxo de conversão</p>
                  <h2 className="mt-1 text-[24px] font-medium leading-[1.33] text-white">
                    PDF → Excel
                  </h2>
                </div>
                <div className="rounded-full border border-white/12 px-4 py-2 text-[14px] font-semibold text-white">
                  Online
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  ["Upload", "Extrato_itau_junho.pdf", "Arquivo validado"],
                  ["Processing", "Identificando banco e lançamentos", "Em andamento"],
                  ["Download", "extrato-junho.xlsx", "Pronto para baixar"],
                ].map(([label, title, status]) => (
                  <div
                    key={label}
                    className="rounded-[20px] border border-white/12 bg-[#16181a] p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[14px] text-white/72">{label}</p>
                        <p className="mt-2 text-[20px] font-medium leading-[1.4] text-white">
                          {title}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-[13px] text-black">
                        {status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {["Banco detectado", "Colunas organizadas", "Exportação XLSX"].map(
                  (item) => (
                    <div
                      key={item}
                      className="rounded-full border border-white/12 px-3 py-3 text-center text-[13px] text-white/72"
                    >
                      {item}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 py-[88px] sm:px-6 lg:px-8">
          <h2 className="text-[48px] font-medium leading-[1.21] tracking-[-0.48px] text-[#191c1f]">
            Como Funciona
          </h2>
          <AnimateOnScroll className="mt-12 grid gap-6 md:grid-cols-3" stagger={90}>
            {howItWorks.map((item) => (
              <article
                key={item.step}
                className="interactive-card rounded-[20px] border border-[#e2e2e7] bg-white p-8"
              >
                <div className="inline-flex rounded-full bg-[#f4f4f4] px-4 py-2 text-[14px] font-semibold text-[#191c1f]">
                  {item.step}
                </div>
                <h3 className="mt-8 text-[24px] font-medium leading-[1.33] text-[#191c1f]">
                  {item.title}
                </h3>
                <p className="mt-4 text-[16px] leading-[1.5] tracking-[0.24px] text-[#505a63]">
                  {item.description}
                </p>
              </article>
            ))}
          </AnimateOnScroll>
        </div>
      </section>

      <section id="beneficios" className="bg-black">
        <div className="mx-auto max-w-[1200px] px-5 py-[88px] sm:px-6 lg:px-8">
          <h2 className="text-[48px] font-medium leading-[1.21] tracking-[-0.48px] text-white">
            Benefícios
          </h2>
          <AnimateOnScroll className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3" stagger={80}>
            {benefits.map((benefit) => (
              <article
                key={benefit.title}
                className="interactive-card rounded-[20px] bg-[#16181a] p-8"
              >
                <h3 className="text-[20px] font-medium leading-[1.4] text-white">
                  {benefit.title}
                </h3>
                <p className="mt-4 text-[16px] leading-[1.5] tracking-[0.24px] text-white/72">
                  {benefit.description}
                </p>
              </article>
            ))}
          </AnimateOnScroll>
        </div>
      </section>

      <section id="funcionalidades" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 py-[88px] sm:px-6 lg:px-8">
          <h2 className="text-[48px] font-medium leading-[1.21] tracking-[-0.48px] text-[#191c1f]">
            Funcionalidades
          </h2>
          <AnimateOnScroll className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3" stagger={70}>
            {features.map((feature, index) => (
              <article
                key={feature}
                className="interactive-card rounded-[20px] border border-[#e2e2e7] bg-white p-8"
              >
                <p className="text-[14px] text-[#505a63]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-6 text-[24px] font-medium leading-[1.33] text-[#191c1f]">
                  {feature}
                </h3>
              </article>
            ))}
          </AnimateOnScroll>
        </div>
      </section>

      <section id="metricas" aria-labelledby="metricas-heading" className="bg-black">
        <div className="mx-auto max-w-[1200px] px-5 py-[88px] sm:px-6 lg:px-8">
          <h2
            id="metricas-heading"
            className="text-[48px] font-medium leading-[1.21] tracking-[-0.48px] text-white"
          >
            Métricas
          </h2>
          <AnimateOnScroll className="mt-12 grid gap-10 md:grid-cols-2 xl:grid-cols-4" stagger={100}>
            {[
              { value: 100000, label: "Extratos convertidos", prefix: "+" },
              { value: 99.9, label: "Disponibilidade", suffix: "%", decimals: 1 },
              { value: 50, label: "bancos Compatíveis", prefix: "+" },
              { value: 30, label: "Tempo médio", prefix: "<", suffix: "s" },
            ].map((item) => (
              <div key={item.label} className="border-t border-white/12 pt-6">
                <p className="text-[40px] font-medium leading-[1.2] tracking-[-0.4px] text-white">
                  <CountUp
                    value={item.value}
                    prefix={item.prefix}
                    suffix={item.suffix}
                    decimals={item.decimals}
                  />
                </p>
                <p className="mt-3 text-[16px] leading-[1.5] tracking-[0.24px] text-white/72">
                  {item.label}
                </p>
              </div>
            ))}
          </AnimateOnScroll>
        </div>
      </section>

      <section id="planos" className="bg-black">
        <div className="mx-auto max-w-[1200px] px-5 py-[88px] sm:px-6 lg:px-8">
          <h2 className="text-[48px] font-medium leading-[1.21] tracking-[-0.48px] text-white">
            Escolha seu plano
          </h2>
          <AnimateOnScroll className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4" stagger={90}>
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`interactive-plan rounded-[20px] p-8 ${
                  plan.featured ? "bg-[#494fdf]" : "bg-[#16181a]"
                }`}
              >
                <h3 className="text-[32px] font-medium leading-[1.19] tracking-[-0.32px] text-white">
                  {plan.name}
                </h3>
                <div className="mt-8">
                  <span className="text-[40px] font-medium leading-[1.2] tracking-[-0.4px] text-white">
                    {plan.price}
                  </span>
                  {plan.period ? (
                    <span className="ml-1 text-[16px] text-white/72">
                      {plan.period}
                    </span>
                  ) : null}
                </div>
                <ul className="mt-8 space-y-4">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="text-[16px] leading-[1.5] tracking-[0.24px] text-white/72"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>
                <a
                  href="/login?mode=signup"
                  className={`interactive-button mt-10 inline-flex h-12 w-full items-center justify-center rounded-full px-6 text-[16px] font-semibold tracking-[0.24px] ${
                    plan.featured
                      ? "bg-white text-[#191c1f]"
                      : "border border-white bg-black text-white"
                  }`}
                >
                  {plan.cta}
                </a>
              </article>
            ))}
          </AnimateOnScroll>
        </div>
      </section>

      <section id="faq" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 py-[88px] sm:px-6 lg:px-8">
          <h2 className="text-[48px] font-medium leading-[1.21] tracking-[-0.48px] text-[#191c1f]">
            Perguntas Frequentes
          </h2>
          <AnimateOnScroll
            className="mt-12 divide-y divide-[#e2e2e7] border-y border-[#e2e2e7]"
            stagger={60}
          >
            {faqs.map((faq) => (
              <details key={faq.question} className="faq-item group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[24px] font-medium leading-[1.33] text-[#191c1f]">
                  <span>{faq.question}</span>
                  <span className="text-[32px] text-[#505a63] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="faq-content grid">
                  <p className="mt-4 max-w-[860px] overflow-hidden text-[16px] leading-[1.5] tracking-[0.24px] text-[#505a63]">
                    {faq.answer}
                  </p>
                </div>
              </details>
            ))}
          </AnimateOnScroll>
        </div>
      </section>

      <section className="bg-black">
        <div className="mx-auto max-w-[1200px] px-5 py-[88px] text-center sm:px-6 lg:px-8">
          <h2 className="mx-auto max-w-[760px] text-[48px] font-medium leading-[1.21] tracking-[-0.48px] text-white">
            Pare de copiar dados manualmente
          </h2>
          <a
            href="/login?mode=signup"
            className="interactive-button mt-10 inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-[20px] font-medium leading-[1.4] text-black"
          >
            Começar Agora
          </a>
        </div>
      </section>

      <footer className="bg-black">
        <div className="mx-auto max-w-[1200px] border-t border-white/12 px-5 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(3,1fr)]">
            <div>
              <p className="text-[24px] font-medium tracking-[-0.24px] text-[#494fdf]">
                BankFlow
              </p>
              <p className="mt-4 max-w-[320px] text-[13px] leading-[1.4] text-white/72">
                Conversão profissional de extratos bancários para Excel e CSV
                com velocidade, precisão e experiência premium.
              </p>
            </div>
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[14px] font-semibold text-white">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#top"
                        className="interactive-link text-[13px] leading-[1.4] text-white/72"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 border-t border-white/12 pt-6 text-[13px] leading-[1.4] text-white/72">
            © 2026 BankFlow. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </main>
  );
}
