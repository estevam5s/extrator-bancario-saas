'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  adminOnly?: boolean;
};

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <path
        d="M4 5.75A1.75 1.75 0 0 1 5.75 4h4.5C11.216 4 12 4.784 12 5.75v4.5A1.75 1.75 0 0 1 10.25 12h-4.5A1.75 1.75 0 0 1 4 10.25zm8 0C12 4.784 12.784 4 13.75 4h4.5C19.216 4 20 4.784 20 5.75v1.5A1.75 1.75 0 0 1 18.25 9h-4.5A1.75 1.75 0 0 1 12 7.25zm0 7.5c0-.966.784-1.75 1.75-1.75h4.5c.966 0 1.75.784 1.75 1.75v4.5A1.75 1.75 0 0 1 18.25 19h-4.5A1.75 1.75 0 0 1 12 17.25zm-8 2.25c0-.966.784-1.75 1.75-1.75h4.5c.966 0 1.75.784 1.75 1.75v1.5A1.75 1.75 0 0 1 10.25 19h-4.5A1.75 1.75 0 0 1 4 17.25z"
        fill="currentColor"
      />
    ),
  },
  {
    href: "/dashboard/nova-conversao",
    label: "Nova Conversão",
    icon: (
      <path
        d="M12 4a1 1 0 0 1 1 1v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5a1 1 0 0 1 1-1"
        fill="currentColor"
      />
    ),
  },
  {
    href: "/dashboard/historico",
    label: "Histórico",
    icon: (
      <path
        d="M12 5a7 7 0 1 1-6.32 10H4a1 1 0 1 1 0-2h3.5A1.5 1.5 0 0 1 9 14.5V18a1 1 0 1 1-2 0v-1.46A9 9 0 1 0 12 3a1 1 0 1 1 0 2m-.75 3.25a1 1 0 0 1 2 0v3.336l2.457 1.418a1 1 0 1 1-1 1.732l-2.957-1.707A1.5 1.5 0 0 1 11.25 11z"
        fill="currentColor"
      />
    ),
  },
  {
    href: "/dashboard/downloads",
    label: "Downloads",
    icon: (
      <path
        d="M12 4a1 1 0 0 1 1 1v7.586l2.293-2.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 1 1 1.414-1.414L11 12.586V5a1 1 0 0 1 1-1M5 18a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1"
        fill="currentColor"
      />
    ),
  },
  {
    href: "/dashboard/assinatura",
    label: "Assinatura",
    icon: (
      <path
        d="M12 3.5 14.626 8l4.874.708-3.526 3.438.832 4.854L12 14.75 7.194 17l.832-4.854L4.5 8.708 9.374 8z"
        fill="currentColor"
      />
    ),
  },
  {
    href: "/dashboard/perfil",
    label: "Perfil",
    icon: (
      <path
        d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4m0 2c-4.418 0-8 2.015-8 4.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5C20 16.015 16.418 14 12 14"
        fill="currentColor"
      />
    ),
  },
  {
    href: "/dashboard/suporte",
    label: "Suporte",
    icon: (
      <path
        d="M12 4a8 8 0 0 0-8 8v4a2 2 0 0 0 2 2h1.5a1.5 1.5 0 0 0 1.5-1.5v-3A1.5 1.5 0 0 0 7.5 12H6a6 6 0 1 1 12 0h-1.5a1.5 1.5 0 0 0-1.5 1.5v3a1.5 1.5 0 0 0 1.5 1.5H18v.5a1.5 1.5 0 0 1-1.5 1.5H13a1 1 0 1 0 0 2h3.5A3.5 3.5 0 0 0 20 18.5V12a8 8 0 0 0-8-8"
        fill="currentColor"
      />
    ),
  },
  {
    href: "/dashboard/admin",
    label: "Admin",
    adminOnly: true,
    icon: (
      <path
        d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5zm0 6a2 2 0 1 1 0 4 2 2 0 0 1 0-4m0 5c2.2 0 4 1.2 4 2.5V17H8v-1.5C8 14.2 9.8 13 12 13"
        fill="currentColor"
      />
    ),
  },
];

function SidebarIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
    >
      {children}
    </svg>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { user, loading, isAdmin, sub, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(pathname));
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#f4f4f4]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#494fdf] border-t-transparent" />
      </div>
    );
  }

  const fullName = (user.email || "").split("@")[0];
  const initials = fullName.slice(0, 2).toUpperCase();
  const planLabel = isAdmin ? "Enterprise" : sub?.trial_active ? "Teste Pro ativo" : `Plano ${(sub?.plan as { name?: string })?.name || "Inicial"}`;
  const items = navItems.filter((i) => !i.adminOnly || isAdmin);

  return (
    <div className="min-h-screen bg-[#f4f4f4] text-[#191c1f]">
      <div className="flex min-h-screen">
        <button
          type="button"
          aria-label="Abrir menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
          className="fixed left-4 top-4 z-50 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-black text-white lg:hidden"
        >
          <span className="flex flex-col gap-1.5">
            <span className="h-0.5 w-5 rounded-full bg-white" />
            <span className="h-0.5 w-5 rounded-full bg-white" />
            <span className="h-0.5 w-5 rounded-full bg-white" />
          </span>
        </button>

        {isOpen ? (
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        ) : null}

        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col bg-black px-5 py-6 transition-transform duration-300 lg:translate-x-0 ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard"
              className="text-[28px] font-medium tracking-[-0.32px] text-white"
              onClick={() => setIsOpen(false)}
            >
              BankFlow
            </Link>
          </div>

          <nav className="mt-10 flex flex-1 flex-col gap-2">
            {items.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-full px-4 py-3 text-[15px] font-medium ${
                    isActive
                      ? "bg-[#16181a] text-white"
                      : "text-white/72 hover:bg-[#16181a] hover:text-white"
                  }`}
                >
                  <SidebarIcon>{item.icon}</SidebarIcon>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 rounded-[20px] border border-white/12 bg-[#16181a] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#494fdf] text-[16px] font-semibold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium text-white">{fullName}</p>
                <p className="truncate text-[13px] text-white/72">{planLabel}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { signOut(); router.push("/"); }}
              className="mt-3 w-full rounded-full border border-white/12 px-4 py-2 text-[13px] font-medium text-white/72 hover:bg-white/5 hover:text-white"
            >
              Sair
            </button>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col lg:pl-[260px]">
          <main className="w-full px-4 pb-10 pt-20 sm:px-6 lg:px-8 lg:pt-8">
            <div className="mx-auto w-full max-w-[1200px]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}