# BankFlow — Plano de Preços & Análise de Mercado

> **BankFlow** é um SaaS que **converte extratos bancários** (PDF, imagem, CSV, OFX) em planilhas
> organizadas (Excel, CSV, OFX, QIF) em segundos. Pare de digitar transação por transação.

---

## 1. Análise de mercado

### Panorama
Contadores, escritórios de contabilidade, autônomos e times financeiros perdem horas digitando extratos
bancários em planilhas para conciliação. O mercado de **bank statement converters** é consolidado lá fora
e cobra por volume (páginas/documentos), não por armazenamento. No Brasil, há demanda crescente por uma
ferramenta em português, com suporte aos formatos dos bancos nacionais (Itaú, Bradesco, Nubank, Inter,
Caixa, BB, Santander) e exportação para OFX (conciliação) e Excel.

### Concorrentes de referência (preços observados em 2025/2026)

| Player | Grátis | Entrada | Intermediário | Avançado |
|---|---|---|---|---|
| **DocuClipper** | Trial | ~US$ 39/mês (200 págs) | ~US$ 74/mês (500 págs) | ~US$ 159/mês (1.500 págs) |
| **Bank Statement Converter** | 5 págs/dia | ~US$ 30/mês | ~US$ 60/mês | por volume |
| **MoneyThumb (2qbo)** | — | ~US$ 25/mês | ~US$ 50/mês | Enterprise |
| **ProperSoft** | Trial | ~US$ 20/conversor | licença única | — |
| **Nanonets / Docparser** | Trial | ~US$ 49/mês | ~US$ 99/mês | por uso |

**Conclusão:** o setor cobra de US$ 20 a US$ 159/mês, sempre **por páginas/documentos processados** (nunca
por GB). Convertendo e adaptando ao mercado brasileiro, o BankFlow se posiciona com preço em Real,
suporte aos bancos nacionais e exportação OFX — competitivo e abaixo da média internacional.

### Diferenciais do BankFlow
- Suporte aos **formatos dos bancos brasileiros** + Nubank/Inter/C6.
- Exporta para **Excel, CSV, OFX e QIF** (OFX = conciliação bancária e importação em ERPs/contabilidade).
- Detecção automática de data, descrição, valor, saldo e tipo (crédito/débito).
- Interface e suporte 100% em português, valores em Real, nota fiscal.
- LGPD: arquivos e transações isolados por conta (RLS); opção de excluir o arquivo após a conversão.

### Conformidade (nada irregular)
- **Não vendemos armazenamento em GB** — cobramos por _uso funcional_ (páginas/conversões por mês,
  formatos de exportação, recursos), prática padrão e transparente do setor.
- O BankFlow apenas **lê e estrutura** os dados que o próprio usuário envia; **não acessa contas
  bancárias** nem usa open banking sem consentimento — o usuário faz upload do extrato manualmente.
- Tratamento de dados em conformidade com a **LGPD** (dados isolados por conta, sem revenda; exclusão sob
  demanda). O usuário é o controlador dos seus próprios dados financeiros.
- Teste grátis de 7 dias e **garantia de reembolso de 7 dias** nos planos pagos (direito de
  arrependimento — art. 49 do CDC, aplicado de forma ampla).

---

## 2. Planos e preços

> Ciclo anual com **−20%** (equivale a ~2,4 meses grátis no ano). Valores em BRL.

| Plano | Mensal | Anual (equiv./mês) | Público-alvo |
|---|---|---|---|
| **Inicial** | Grátis | Grátis | Testar / uso pessoal |
| **Starter** | R$ 29/mês | R$ 23/mês (R$ 278/ano) | Autônomo / MEI |
| **Pro** ⭐ | R$ 79/mês | R$ 63/mês (R$ 758/ano) | Contador / PME |
| **Enterprise** | R$ 249/mês | R$ 199/mês (R$ 2.390/ano) | Escritório de contabilidade |

### Detalhamento de funcionalidades

#### 🆓 Inicial — Grátis
- Até **10 páginas/mês** convertidas
- **5 conversões/mês**
- Formatos de entrada: **PDF, CSV, OFX**
- Exportação: **CSV**
- Detecção de data, descrição e valor
- Histórico de 30 dias
- 1 usuário
- Suporte da comunidade

#### 🚀 Starter — R$ 29/mês
- Tudo do Inicial, mais:
- Até **150 páginas/mês**
- **Conversões ilimitadas**
- Exportação: **CSV + Excel (XLSX)**
- Categorização automática de transações
- Detecção de saldo e tipo (crédito/débito)
- Histórico de 12 meses
- Suporte por e-mail

#### ⭐ Pro — R$ 79/mês (mais popular)
- Tudo do Starter, mais:
- Até **800 páginas/mês**
- Exportação: **CSV, Excel, OFX e QIF** (conciliação)
- **Conversão em lote** (vários arquivos de uma vez)
- Regras de categorização personalizadas
- **API de integração**
- Mesclar vários extratos num só relatório
- **3 usuários**
- Suporte prioritário

#### 🏢 Enterprise — R$ 249/mês
- Tudo do Pro, mais:
- **Páginas ilimitadas**
- **Usuários ilimitados** + papéis e permissões
- **Marca própria** (white-label) nos relatórios exportados
- **SSO** e log de auditoria
- Webhooks e API com limites ampliados
- Retenção e exclusão automática configuráveis
- Gerente de conta dedicado (SLA)

---

## 3. Limites por plano (resumo técnico)

| Recurso | Inicial | Starter | Pro | Enterprise |
|---|---|---|---|---|
| Páginas/mês | 10 | 150 | 800 | ∞ |
| Conversões/mês | 5 | ∞ | ∞ | ∞ |
| Entrada | PDF, CSV, OFX | PDF, CSV, OFX | + imagem | + imagem |
| Exportação | CSV | CSV, Excel | CSV, Excel, OFX, QIF | Todos |
| Conversão em lote | — | — | ✓ | ✓ |
| Categorização | — | Automática | + regras | + regras |
| API / Webhooks | — | — | ✓ | ✓ ampliada |
| Usuários | 1 | 1 | 3 | ∞ |
| White-label / SSO | — | — | — | ✓ |
| Histórico | 30 dias | 12 meses | Ilimitado | Ilimitado |
| Suporte | Comunidade | E-mail | Prioritário | Dedicado (SLA) |

> **Sem cobrança por armazenamento em GB.** A cobrança é por uso funcional (páginas e conversões por mês,
> formatos de exportação e recursos), modelo padrão e transparente do mercado de conversão de extratos.

---

## 4. Política de teste e reembolso
- **7 dias grátis** com acesso ao nível **Pro** ao criar a conta (sem cartão).
- Após o teste, sem assinatura, a conta passa ao plano **Inicial** (rotas/recursos reduzidos);
  o histórico continua salvo, mas os limites do plano grátis passam a valer.
- Planos pagos têm **garantia de reembolso de 7 dias** (direito de arrependimento).
- Pagamento seguro via **Stripe**. Nota fiscal automática.
