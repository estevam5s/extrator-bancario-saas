import type { Metadata } from 'next';
import { ListaLegal, AberturaLegal } from '@/components/legal/documentos';
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

const TITULO = 'Documentos legais', TEXTO = 'Termos, privacidade, cookies, segurança e SLA do BankFlow, em linguagem direta.';
export const metadata: Metadata = { title: TITULO, description: TEXTO, alternates: { canonical: '/legal' }, openGraph: { title: TITULO, description: TEXTO, url: '/legal', type: 'website', images: ['/og.png'] } };

export default function Pagina() {
  return <main id="topo" className="min-h-screen bg-creme text-tinta"><SiteHeader /><AberturaLegal titulo={TITULO} texto={TEXTO} /><ListaLegal /><SiteFooter /></main>;
}
