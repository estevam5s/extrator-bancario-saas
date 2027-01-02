import type { Metadata } from 'next';
import { PaginaNaoEncontrada } from '@/components/legal/documentos';
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata: Metadata = { title: 'Página não encontrada', robots: { index: false, follow: true } };
const PAGINAS: [string, string, string][] = [
  ['/', 'Início', 'Extrato em PDF vira Excel, CSV ou OFX'],
  ['/#formatos', 'Formatos', 'Os arquivos que o BankFlow gera'],
  ['/#planos', 'Planos', 'Preços por mês e por ano'],
  ['/#perguntas', 'Perguntas', 'Bancos, limites e segurança do arquivo'],
  ['/login', 'Entrar', 'Acesse o painel com a sua conta'],
];

export default function NaoEncontrada() {
  return <main id="topo" className="min-h-screen bg-creme text-tinta"><SiteHeader /><PaginaNaoEncontrada paginas={PAGINAS} /><SiteFooter /></main>;
}
