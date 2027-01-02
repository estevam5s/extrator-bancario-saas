import Abertura from '@/components/abertura';
import ChatSistema from "@/components/chat-sistema";
import type { Metadata } from "next";
import { CookieConsent } from "@/components/cookie-consent";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/auth-context";
import { createAdminClient } from "@/lib/supabase";
import { DadosDoSite } from "@/components/legal/dados-do-site";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});
const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const SITE = "https://extrator.sysresearch.com.br";
const DESC = "Transforme extratos bancários (PDF) em planilhas organizadas em segundos. Suporte aos bancos brasileiros, exportação Excel, CSV, OFX e QIF. Teste os planos pagos por 7 dias.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "BankFlow: extratos bancários em Excel, CSV e OFX", template: "%s · BankFlow" },
  description: DESC,
  keywords: ["converter extrato bancário", "extrato PDF para Excel", "extrato para CSV", "OFX", "conciliação bancária", "extrato para planilha"],
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", locale: "pt_BR", url: SITE, siteName: "BankFlow", title: "BankFlow: extratos bancários em Excel, CSV e OFX", description: DESC, images: [{ url: `${SITE}/og.png`, width: 1200, height: 630, alt: "BankFlow" }] },
  twitter: { card: "summary_large_image", title: "BankFlow: extratos bancários em Excel, CSV e OFX", description: DESC, images: [`${SITE}/og.png`] },
  robots: { index: true, follow: true },
};

async function brandCss(): Promise<string> {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return "";
    const { data } = await createAdminClient().from("brand_settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return "";
    const v: string[] = [];
    const map: Record<string, string> = { logo_site_px: "--logo-site", logo_login_px: "--logo-login", logo_dashboard_px: "--logo-dashboard", logo_admin_px: "--logo-admin", favicon_px: "--favicon-size" };
    for (const [col, cssvar] of Object.entries(map)) if ((data as any)[col]) v.push(`${cssvar}:${(data as any)[col]}px`);
    return v.length ? `:root{${v.join(";")}}` : "";
  } catch { return ""; }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const css = await brandCss();
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} h-full antialiased`}>
      {css && <head><style dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body className="min-h-full flex flex-col">
        <Abertura />
        <AuthProvider>{children}</AuthProvider>
        <CookieConsent />
      <DadosDoSite /><ChatSistema /></body>
    </html>
  );
}
