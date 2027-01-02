/** Dados estruturados para buscadores: quem faz, o que é e onde fica. Só fatos, sem nota nem avaliação. */
const DADOS = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': 'https://extrator.sysresearch.com.br/#site', url: 'https://extrator.sysresearch.com.br', name: 'BankFlow', inLanguage: 'pt-BR', publisher: { '@id': 'https://extrator.sysresearch.com.br/#autor' } },
    { '@type': 'Person', '@id': 'https://extrator.sysresearch.com.br/#autor', name: 'Estevam Souza', url: 'https://www.estevamsouza.com.br' },
    { '@type': 'SoftwareApplication', name: 'BankFlow', url: 'https://extrator.sysresearch.com.br', applicationCategory: 'FinanceApplication', operatingSystem: 'Web', inLanguage: 'pt-BR', description: 'Converte extratos bancários em PDF para Excel, CSV, OFX e QIF.', author: { '@id': 'https://extrator.sysresearch.com.br/#autor' } },
  ],
};
export const DadosDoSite = () => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DADOS).replace(/</g, '\\u003c') }} />;
