import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/auth-context";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BankFlow — Converta extratos bancários em Excel, CSV e OFX",
  description:
    "Transforme extratos bancários (PDF, CSV, OFX) em planilhas organizadas em segundos. Suporte aos bancos brasileiros, exportação Excel, CSV, OFX e QIF. Comece grátis.",
  metadataBase: new URL("https://extrator-bancario-saas.vercel.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
