import {
  Card,
  DashboardPageHeader,
  FieldShell,
  InputBase,
} from "../dashboard-components";

const accessLogs = [
  ["24/06/2026 14:32", "187.45.22.10", "MacBook Pro · Safari"],
  ["23/06/2026 09:14", "177.92.18.44", "iPhone 15 · Safari"],
  ["21/06/2026 18:02", "200.155.90.12", "Windows · Chrome"],
];

export default function PerfilPage() {
  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title="Perfil"
        description="Atualize seus dados de acesso, segurança e acompanhe os últimos logins."
      />

      <Card>
        <div className="grid gap-6 md:grid-cols-2">
          <FieldShell label="Nome">
            <InputBase defaultValue="Estevam Souza" />
          </FieldShell>
          <FieldShell label="Email">
            <InputBase type="email" defaultValue="estevam@extratoxl.com" />
          </FieldShell>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <FieldShell label="Senha">
            <InputBase type="password" defaultValue="123456789" />
          </FieldShell>
          <button
            type="button"
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#101010] px-6 text-[16px] font-semibold tracking-[0.24px] text-white"
          >
            Alterar senha
          </button>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 rounded-[22px] bg-[#f6eadb] p-5">
          <div>
            <p className="text-[16px] font-medium text-[#101010]">
              Autenticação em dois fatores
            </p>
            <p className="mt-1 text-[14px] text-[#5b5b63]">
              Adicione uma camada extra de segurança à sua conta.
            </p>
          </div>
          <button
            type="button"
            aria-pressed="true"
            className="relative inline-flex h-8 w-14 items-center rounded-full bg-[#c2410c] p-1"
          >
            <span className="ml-auto h-6 w-6 rounded-full bg-[#fffdf9]" />
          </button>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-[#e6dccf] px-8 py-6">
          <h2 className="text-[24px] font-medium leading-[1.33] text-[#101010]">
            Logs de acesso
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="border-b border-[#e6dccf] text-left">
                {["Data", "IP", "Dispositivo"].map((column) => (
                  <th
                    key={column}
                    className="px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#8a8073]"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {accessLogs.map(([date, ip, device]) => (
                <tr key={`${date}-${ip}`} className="border-b border-[#e6dccf] last:border-b-0">
                  <td className="px-8 py-5 text-[15px] text-[#101010]">{date}</td>
                  <td className="px-8 py-5 text-[15px] text-[#5b5b63]">{ip}</td>
                  <td className="px-8 py-5 text-[15px] text-[#5b5b63]">{device}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}