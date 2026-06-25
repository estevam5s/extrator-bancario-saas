import Link from "next/link";

export function DashboardPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-[32px] font-medium leading-[1.19] tracking-[-0.32px] text-[#191c1f]">
          {title}
        </h1>
        <p className="mt-2 text-[16px] leading-[1.5] tracking-[0.24px] text-[#505a63]">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[20px] border border-[#e2e2e7] bg-white p-8 ${className}`}
    >
      {children}
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Concluído: "bg-[#00a87e] text-white",
    Processando: "bg-[#ec7e00] text-white",
    Erro: "bg-[#e23b4a] text-white",
    Aguardando: "bg-[#f4f4f4] text-[#505a63]",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[13px] font-semibold ${
        styles[status] ?? "bg-[#f4f4f4] text-[#505a63]"
      }`}
    >
      {status}
    </span>
  );
}

export function PillButton({
  children,
  href,
  variant = "dark",
}: {
  children: React.ReactNode;
  href?: string;
  variant?: "dark" | "outline" | "soft";
}) {
  const className = `inline-flex h-12 items-center justify-center rounded-full px-6 text-[16px] font-semibold tracking-[0.24px] ${
    variant === "dark"
      ? "bg-black text-white"
      : variant === "outline"
        ? "border border-[#191c1f] bg-white text-[#191c1f]"
        : "bg-[#f4f4f4] text-[#191c1f]"
  }`;

  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return <span className={className}>{children}</span>;
}

export function FieldShell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-3">
      <span className="text-[14px] font-medium text-[#505a63]">{label}</span>
      {children}
    </label>
  );
}

export function InputBase(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="h-14 rounded-[12px] border border-[#e2e2e7] bg-white px-4 text-[16px] text-[#191c1f] outline-none placeholder:text-[#8d969e]"
    />
  );
}

export function SelectBase(
  props: React.SelectHTMLAttributes<HTMLSelectElement>,
) {
  return (
    <select
      {...props}
      className="h-14 rounded-[12px] border border-[#e2e2e7] bg-white px-4 text-[16px] text-[#191c1f] outline-none"
    />
  );
}