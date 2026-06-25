import { Card, DashboardPageHeader } from "../dashboard-components";

const supportCards = [
  {
    title: "Chat interno",
    description:
      "Fale com nossa equipe em tempo real para resolver dúvidas operacionais e técnicas.",
    action: "Iniciar conversa",
  },
  {
    title: "Base de conhecimento",
    description:
      "Acesse guias, tutoriais e respostas rápidas sobre conversão, exportação e integrações.",
    action: "Explorar artigos",
  },
  {
    title: "Abrir chamado",
    description:
      "Registre solicitações detalhadas para acompanhamento com SLA e histórico completo.",
    action: "Criar chamado",
  },
];

export default function SuportePage() {
  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title="Suporte"
        description="Escolha o canal ideal para falar com o time BankFlow."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {supportCards.map((card, index) => (
          <Card key={card.title}>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f4f4f4] text-[#494fdf]">
              <span className="text-[20px] font-semibold">0{index + 1}</span>
            </div>
            <h2 className="mt-8 text-[24px] font-medium leading-[1.33] text-[#191c1f]">
              {card.title}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.5] tracking-[0.24px] text-[#505a63]">
              {card.description}
            </p>
            <button
              type="button"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-black px-6 text-[16px] font-semibold tracking-[0.24px] text-white"
            >
              {card.action}
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}