import Link from "next/link";
import { BrandLockup } from "@/components/brand";
import { LEGAL_LINKS } from "@/lib/legal-links";

const SITE: [string, string][] = [["/#como-funciona", "Como funciona"], ["/#formatos", "Formatos"], ["/#recursos", "Recursos"], ["/#planos", "Planos"], ["/#perguntas", "Perguntas"], ["/login", "Entrar"]];

/** Rodapé do site, igual na página inicial, nos documentos e na 404. */
export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-[1320px] px-5 pb-12 pt-10 text-[15px] text-cinza-texto sm:px-8">
      <div className="grid gap-10 border-t border-tinta/15 pt-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_.7fr_1.5fr]">
        <div className="sm:col-span-2 lg:col-span-1"><BrandLockup /><p className="mt-5 max-w-[340px]">Extratos bancários em PDF viram planilha ou arquivo para o seu sistema.</p><a href="mailto:contato@estevamsouza.com.br" className="mt-4 inline-block font-semibold text-tinta hover:text-laranja-forte">contato@estevamsouza.com.br</a></div>
        <nav aria-label="Site"><p className="font-semibold text-tinta">Site</p><ul className="mt-4 space-y-2.5">{SITE.map(([h, n]) => <li key={h}><Link href={h} className="hover:text-laranja-forte">{n}</Link></li>)}</ul></nav>
        <nav aria-label="Documentos"><p className="font-semibold text-tinta">Documentos</p><ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">{LEGAL_LINKS.map(([h, n]) => <li key={h}><Link href={h} className="hover:text-laranja-forte">{n}</Link></li>)}</ul></nav>
      </div>
      <p className="mt-12">© {new Date().getFullYear()} BankFlow. Feito por <a href="https://www.estevamsouza.com.br" className="hover:text-laranja-forte">Estevam Souza</a>.</p>
    </footer>
  );
}
