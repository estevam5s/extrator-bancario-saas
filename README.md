<div align="center">

<img src="public/brand/bankflow-icon.svg" alt="BankFlow" width="120" />

# BankFlow: conversor de extratos bancários em PDF para Excel, CSV e OFX

**Envie o extrato do banco em PDF e receba uma planilha limpa (XLSX/CSV) em segundos, com reconhecimento automático de dezenas de layouts de bancos, 100% na nuvem.**

O **BankFlow** converte **extratos bancários em PDF** para **XLSX/CSV** prontos para conciliação e contabilidade. Faz o parsing do PDF (mupdf/pdf.js/unpdf), reconhece automaticamente layouts de vários bancos, e entrega o download, com histórico, downloads, planos e limites por assinatura.

**Produção:** [extrator-bancario-saas-ecru.vercel.app](https://extrator-bancario-saas-ecru.vercel.app)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PDF.js](https://img.shields.io/badge/PDF.js-E44D26?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Deploy_Vercel](https://img.shields.io/badge/Deploy_Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## O que é o BankFlow

Uma ferramenta que **extrai as transações** de um extrato em PDF e monta uma planilha estruturada (data, descrição, valor, saldo), eliminando digitação manual para contadores e financeiro.

## Para quem serve

- **Contadores e escritórios** que recebem extratos em PDF.
- **Financeiro** que precisa conciliar lançamentos.
- Quem quer transformar PDF de banco em planilha rapidamente.

## Funcionalidades

- **Nova conversão**: upload do PDF e processamento (`/dashboard/nova-conversao`, `/api/convert`)
- **Reconhecimento de layouts**: dezenas de bancos suportados (parsing com mupdf/pdf.js/unpdf)
- **Resultado e download**: XLSX/CSV (`/dashboard/resultado`, `/dashboard/downloads`, `/api/export`)
- **Histórico**: conversões anteriores (`/dashboard/historico`, `/api/conversions`)
- **Assinatura e perfil**: (`/dashboard/assinatura`, `/dashboard/perfil`)
- **Admin e suporte**: (`/dashboard/admin`, `/dashboard/suporte`)

## Billing (Stripe)

`/api/checkout` → `/api/webhook` (assinado) → `/api/portal`. Cota de conversões por plano.

## Marca

<img src="public/brand/bankflow-symbol.svg" alt="Símbolo do BankFlow" width="160" />

Um pássaro de corpo arredondado cuja asa são duas linhas de planilha: o extrato "voa" e chega como planilha.
O bico laranja é o único acento de cor. Desenhado em 20/12/2026 com a skill `logo-design`, no estilo dos
cartazes do repositório kaankiziltug/logo-design-skill (forma sólida, uma cor escura, fundo quente).

| Uso | Arquivo |
|---|---|
| Símbolo (fundo claro) | `public/brand/bankflow-symbol.svg` |
| Símbolo (fundo escuro) | `public/brand/bankflow-symbol-light.svg` |
| Ícone de app (ladrilho laranja) | `public/brand/bankflow-icon.svg`, `public/brand/bankflow-icon-512.png` |
| Favicon e ícones do Next | `src/app/favicon.ico`, `src/app/icon.png`, `src/app/apple-icon.png` |
| Componente React | `src/components/brand.tsx` (`BrandMark`, `BrandLockup`) |

Cores: creme `#FFF6EC` (fundo), tinta `#101010`, laranja `#FF4F01` (acentos) e laranja escuro `#C2410C`
(botões e links com texto branco, por contraste). Tipos: Bricolage Grotesque nos títulos, Manrope no texto.

## Cadastro fechado

O site não oferece criação de conta: a tela `/login` só entra, e "Esqueci a senha" leva a `/redefinir-senha`.
Contas novas são criadas pelo administrador no Supabase.

## Stack tecnológica

- **Next.js** (App Router) · **React** · **TypeScript**
- **Tailwind CSS**
- **Supabase** (Postgres, Auth, RLS, Storage)
- **mupdf** + **pdfjs-dist** + **unpdf** + **@napi-rs/canvas** (parsing de PDF)
- **Stripe** (assinaturas) · **Vercel**

## Rotas principais

- **Público**: `/`, `/login`, `/2fa`
- **Dashboard**: `/dashboard`, `/dashboard/nova-conversao`, `/dashboard/resultado`, `/dashboard/downloads`, `/dashboard/historico`, `/dashboard/assinatura`, `/dashboard/perfil`, `/dashboard/admin`, `/dashboard/suporte`
- **API**: `/api/convert`, `/api/conversions`, `/api/export`, `/api/plans`, `/api/checkout`, `/api/subscription`, `/api/portal`, `/api/webhook`, `/api/admin`, `/api/dashboard`

## Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## Como rodar localmente

```bash
npm install\ncp .env.example .env.local   # preencha as variáveis\nnpm run dev
```

## Scripts

| Script | Ação |\n|---|---|\n| `npm run dev` | desenvolvimento |\n| `npm run build` | build de produção |\n| `npm run start` | sobe o build |\n| `npm run lint` | lint |

## Segurança

- Autenticação e isolamento de dados por conta (RLS no Supabase).\n- Webhooks de pagamento assinados; chave `service_role` restrita ao servidor.\n- 2FA quando disponível e boas práticas de headers/CSP.

## Roadmap

- Mais bancos e cartões suportados
- Conciliação automática com plano de contas
- Exportação OFX
- API para automação

## Licença

Projeto proprietário. Todos os direitos reservados ao autor.

---

<div align="center">
Feito com ❤ · <a href="https://extrator-bancario-saas.vercel.app">extrator-bancario-saas.vercel.app</a>
</div>
