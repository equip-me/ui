"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Brand } from "./brand";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  Menu,
  X,
  Home,
  Search,
  ShoppingBag,
  Settings,
  LayoutDashboard,
  Building2,
  UserPlus,
  Bell,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useAuth } from "@/lib/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/api/users";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { Sheet, SheetTrigger, SheetTitle, SheetContent, SheetClose } from "@/components/ui/sheet";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/components/layout/notification-bell";
import { UserMenu } from "@/components/layout/user-menu";
import { JoinOrgDialog } from "@/components/org/join-org-dialog";

const navLinks = [
  { href: "/", labelKey: "nav.home" as const },
  { href: "/listings", labelKey: "nav.catalog" as const },
  { href: "/organizations", labelKey: "nav.organizations" as const },
  { href: "/orders", labelKey: "nav.orders" as const, authRequired: true },
] as const;

export function PublicNavbar() {
  const pathname = usePathname();
  const activePath = "/" + (pathname.split("/")[2] ?? "");
  const t = useTranslations();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
      <div className="market-container flex h-16 items-center justify-between lg:h-[76px]">
        {/* Logo */}
        <Brand />

        {/* Desktop nav */}
        <nav className="ml-12 mr-auto hidden h-full items-center gap-7 lg:flex xl:ml-20 xl:gap-9">
          {navLinks.map(({ href, labelKey, ...rest }) => (
            <Link
              key={href}
              href={"authRequired" in rest && !isAuthenticated ? "/login" : href}
              aria-current={activePath === href ? "page" : undefined}
              className="flex h-full items-center border-b-[3px] border-transparent pt-[3px] text-[15px] font-medium hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
            >
              {t(labelKey)}
            </Link>
          ))}
        </nav>

        {/* Desktop right */}
        <div className="hidden items-center gap-3 lg:flex">
          <LocaleSwitcher />
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <UserMenu />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-10 px-3 text-sm")}
              >
                {t("auth.login")}
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "bg-primary text-primary-foreground hover:bg-primary/90",
                  "h-10 px-5 text-sm",
                )}
              >
                {t("market.register")}
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <div className="flex items-center gap-5 lg:hidden">
          {!isAuthenticated && (
            <Link href="/login" className="text-sm font-medium">
              {t("auth.login")}
            </Link>
          )}
          <MobileDrawer />
        </div>
      </div>
    </header>
  );
}

const navItemClass =
  "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-foreground hover:bg-muted hover:text-foreground transition-colors";

function MobileDrawer() {
  const t = useTranslations();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const token = useAuthStore((s) => s.token);
  const { user, logout } = useAuth();
  const userId = user?.id;
  const { data: orgsData } = useQuery({
    queryKey: ["user-organizations", userId],
    queryFn: () => usersApi.myOrganizations(token!),
    enabled: !!token && !!userId,
    staleTime: 60_000,
  });
  const hasOrgs = (orgsData?.items?.length ?? 0) > 0;

  const close = () => setOpen(false);

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
          aria-label={t("nav.menu")}
        >
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent side="right" showCloseButton={false} className={"w-80 p-0"}>
          <SheetTitle className="sr-only">{t("common.appName")}</SheetTitle>
          <div className="flex h-full flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <Brand onClick={close} />
              <SheetClose className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-muted transition-colors">
                <X className="size-4" />
                <span className="sr-only">{t("nav.close")}</span>
              </SheetClose>
            </div>

            {/* User info */}
            {isAuthenticated && user && (
              <div className="border-b border-border px-5 py-3">
                <p className="text-sm font-medium truncate">
                  {[user.name, user.surname].filter(Boolean).join(" ")}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            )}

            {/* Nav items */}
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
              {/* Main nav */}
              <Link href={`/${locale}`} onClick={close} className={navItemClass}>
                <Home className="size-4 shrink-0" />
                {t("nav.home")}
              </Link>
              <Link href={`/${locale}/listings`} onClick={close} className={navItemClass}>
                <Search className="size-4 shrink-0" />
                {t("nav.catalog")}
              </Link>
              <Link href={`/${locale}/organizations`} onClick={close} className={navItemClass}>
                <Building2 className="size-4 shrink-0" />
                {t("nav.organizations")}
              </Link>
              <Link
                href={isAuthenticated ? `/${locale}/orders` : `/${locale}/login`}
                onClick={close}
                className={navItemClass}
              >
                <ShoppingBag className="size-4 shrink-0" />
                {t("nav.orders")}
              </Link>

              {isAuthenticated && (
                <>
                  <Link href={`/${locale}/settings`} onClick={close} className={navItemClass}>
                    <Settings className="size-4 shrink-0" />
                    {t("nav.settings")}
                  </Link>

                  <div className="my-2 border-t border-border" />
                  {hasOrgs && (
                    <Link href={`/${locale}/org`} onClick={close} className={navItemClass}>
                      <LayoutDashboard className="size-4 shrink-0" />
                      {t("nav.dashboard")}
                    </Link>
                  )}
                  <Link href={`/${locale}/organizations/new`} onClick={close} className={navItemClass}>
                    <Building2 className="size-4 shrink-0" />
                    {t("nav.createOrg")}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      setJoinOpen(true);
                    }}
                    className={cn(navItemClass, "w-full text-left")}
                  >
                    <UserPlus className="size-4 shrink-0" />
                    {t("nav.joinOrg")}
                  </button>

                  <div className="my-2 border-t border-border" />
                  <div className={cn(navItemClass, "text-muted-foreground cursor-default")}>
                    <Bell className="size-4 shrink-0" />
                    {t("common.comingSoon")}
                  </div>

                  <div className="my-2 border-t border-border" />
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      logout();
                    }}
                    className={cn(
                      navItemClass,
                      "w-full text-left text-destructive hover:bg-destructive/10 hover:text-destructive",
                    )}
                  >
                    <LogOut className="size-4 shrink-0" />
                    {t("nav.logout")}
                  </button>
                </>
              )}

              {!isAuthenticated && (
                <>
                  <div className="my-2 border-t border-border" />
                  <div className="flex flex-col gap-2 px-1">
                    <Link
                      href={`/${locale}/login`}
                      onClick={close}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
                    >
                      {t("auth.login")}
                    </Link>
                    <Link
                      href={`/${locale}/register`}
                      onClick={close}
                      className={cn(
                        buttonVariants({ size: "sm" }),
                        "w-full bg-primary text-primary-foreground hover:bg-primary/90",
                      )}
                    >
                      {t("market.register")}
                    </Link>
                  </div>
                </>
              )}
            </nav>

            {/* Bottom: locale switcher + theme */}
            <div className="border-t border-border px-5 py-3 flex items-center justify-between">
              <LocaleSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </SheetContent>
      </Sheet>
      <JoinOrgDialog open={joinOpen} onOpenChange={setJoinOpen} />
    </>
  );
}
