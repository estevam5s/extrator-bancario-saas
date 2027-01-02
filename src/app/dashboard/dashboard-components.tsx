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
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.6px] sm:text-[32px] text-[#101010]">
          {title}
        </h1>
        <p className="mt-2 text-[16px] leading-[1.5] tracking-[0.24px] text-[#5b5b63]">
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
      className={`rounded-[22px] border border-[#e6dccf] bg-[#fffdf9] p-8 ${className}`}
    >
      {children}
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Concluído: "bg-[#0f7b55] text-white",
    Processando: "bg-[#ec7e00] text-white",
    Erro: "bg-[#c8283a] text-white",
    Aguardando: "bg-[#f6eadb] text-[#5b5b63]",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[13px] font-semibold ${
        styles[status] ?? "bg-[#f6eadb] text-[#5b5b63]"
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
      ? "bg-[#101010] text-white"
      : variant === "outline"
        ? "border border-[#101010] bg-[#fffdf9] text-[#101010]"
        : "bg-[#f6eadb] text-[#101010]"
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
      <span className="text-[14px] font-medium text-[#5b5b63]">{label}</span>
      {children}
    </label>
  );
}

export function InputBase(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="h-14 rounded-[12px] border border-[#e6dccf] bg-[#fffdf9] px-4 text-[16px] text-[#101010] outline-none placeholder:text-[#8a8073]"
    />
  );
}

export function SelectBase(
  props: React.SelectHTMLAttributes<HTMLSelectElement>,
) {
  return (
    <select
      {...props}
      className="h-14 rounded-[12px] border border-[#e6dccf] bg-[#fffdf9] px-4 text-[16px] text-[#101010] outline-none"
    />
  );
}