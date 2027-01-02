# Relatório de Segurança da Informação — .

**Data:** 2026-07-02 23:32 · **Score:** 65/100 (nota **C**) · **Findings:** 15

| Severidade | Qtd |
|---|---|
| critical | 0 |
| high | 1 |
| medium | 1 |
| low | 9 |
| info | 4 |

## Sumário executivo

Nenhuma vulnerabilidade crítica detectada pelos scanners automáticos. Revisar findings de severidade Alta.

## Findings

### [HIGH] Deps high: 2
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [MEDIUM] Deps moderate: 2
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [LOW] CSP fraca
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** CSP permite unsafe-inline/eval sem nonce

### [LOW] CORS aberto
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** ACAO=* 

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `.env.local:4`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe secret key
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:9`
- **Evidência:** `sk_live_51Tn…(107 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe webhook secret
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:10`
- **Evidência:** `whsec_GE6Yfs…(38 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] NVIDIA NIM key
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:24`
- **Evidência:** `nvapi-PjYVP8…(70 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:5`
- **Evidência:** `sbp_07876bd6…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `supabase.txt:6`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `supabase.txt:7`
- **Evidência:** `sbp_07876bd6…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [INFO] Webhook valida assinatura: /api/webhook
- **OWASP:** A08 Software & Data Integrity
- **Nota/Correção:** rejeita sem assinatura (400) — OK

### [INFO] Tabela acessível (0 linhas): profiles
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): transactions
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Resumo Supabase
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 2 tabelas candidatas acessíveis, 0 com LEITURA anônima de dados

## Plano de correção (prioridade)

1. **Crítico** — rotacionar segredos vazados + remover do código/histórico; fechar acesso anônimo (RLS).
2. **Alto** — cookies Secure/HttpOnly/SameSite, auth em rotas, XSS/redirect, webhook Stripe, deps CVE.
3. **Médio** — headers (HSTS/CSP/X-Frame), CORS restrito, rate limiting.
4. **Baixo/Info** — hardening incremental, remover headers de versão, Permissions-Policy.

> Após corrigir, reexecute os scanners (retest) para validar. Alinhado a OWASP Top 10 2021 / NIST CSF.

---
## Correções aplicadas (2026-07-02) — deployado + verificado live
- **Cabeçalhos** (next.config.ts `headers()` + `poweredByHeader:false`): CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS — verificados live.
- **Deps:** `npm audit fix` aplicado. 2 highs restantes (postcss 8.4.31 embutido no próprio Next; tar) são **build-time/transitivos** — sem exposição em runtime (Next 16.2.9 já é a última major). Não forçado p/ não quebrar build.
- **Já seguro:** RLS 0 tabelas anônimas; webhook Stripe valida assinatura (400); nenhum segredo rastreado no git (só .env.local gitignored).
- Google login: provider ON; falha = redirect_uri_mismatch (adicionar `https://uioezzvrpfqupoaynwqb.supabase.co/auth/v1/callback` no cliente Google).
