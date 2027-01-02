/**
 * Marca do BankFlow: um pássaro de corpo arredondado cuja asa são duas linhas de planilha.
 * O extrato "voa" e chega como planilha. O bico laranja é o único acento de cor.
 * Arquivos-mestre em public/brand/ (SVG) e ícones em src/app/ (favicon, icon, apple-icon).
 */
const CORPO =
  "M18 176A96 96 0 0 1 210 176Z M61 128h58a7 7 0 0 1 0 14h-58a7 7 0 0 1 0-14Z M61 150h36a7 7 0 0 1 0 14h-36a7 7 0 0 1 0-14Z M166 112a9 9 0 1 0 0.01 0Z";
const BICO = "M192 122.6L236 148L192 173.4Z";

export function BrandMark({ className = "h-7", claro = false, title, corBico = "#ff4f01" }: { className?: string; claro?: boolean; title?: string; corBico?: string }) {
  return (
    <svg viewBox="14 76 226 104" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path fill={claro ? "#fff6ec" : "#101010"} fillRule="evenodd" d={CORPO} />
      <path fill={corBico} d={BICO} />
    </svg>
  );
}

export function BrandLockup({ claro = false, className = "" }: { claro?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark className="h-[26px] w-auto" claro={claro} />
      <span className={`font-display text-[26px] font-bold leading-none tracking-[-0.03em] ${claro ? "text-[#fff6ec]" : "text-[#101010]"}`}>
        BankFlow
      </span>
    </span>
  );
}
