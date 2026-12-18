"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { LayoutGrid, Users, Settings, Menu, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useOrgGuard } from "@/lib/hooks/use-org-guard";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { Brand } from "./brand";
import { LocaleSwitcher } from "./locale-switcher";
import { OrgSwitcher } from "./org-switcher";

function SidebarContent({ onNavClick }: { onNavClick?: () => void }) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const { role } = useOrgGuard();

  const navLinks = [
    {
      href: `/${locale}/org/orders`,
      label: t("dashboard.sidebar.orders"),
      icon: ShoppingBag,
    },
    {
      href: `/${locale}/org/listings`,
      label: t("dashboard.sidebar.listings"),
      icon: LayoutGrid,
    },
    {
      href: `/${locale}/org/members`,
      label: t("dashboard.sidebar.members"),
      icon: Users,
    },
    ...(role === "admin"
      ? [
          {
            href: `/${locale}/org/settings`,
            label: t("dashboard.sidebar.settings"),
            icon: Settings,
          },
        ]
      : []),
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[76px] shrink-0 items-center border-b px-6">
        <Brand onClick={onNavClick} />
      </div>
      <OrgSwitcher />
      {/* Nav links */}
      <nav className="flex-1 space-y-1 px-4 py-5">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              aria-current={isActive ? "page" : undefined}
              href={href}
              onClick={onNavClick}
              className={[
                "flex items-center gap-3 rounded-lg px-4 py-3 text-[15px] font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              <Icon className="size-[18px] shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center justify-between border-t px-6 py-4">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
    </div>
  );
}

export function OrgSidebar() {
  const [open, setOpen] = useState(false);
  const t = useTranslations();
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto border-r bg-background xl:block">
        <SidebarContent />
      </aside>
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b bg-background px-4 xl:hidden">
        <Brand />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label={t("nav.menu")}
            className="grid size-10 place-items-center rounded-lg hover:bg-muted"
          >
            <Menu size={21} />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 overflow-y-auto p-0">
            <SheetTitle className="sr-only">{t("nav.dashboard")}</SheetTitle>
            <SidebarContent onNavClick={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
}
