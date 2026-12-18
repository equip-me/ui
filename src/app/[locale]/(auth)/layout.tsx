import { Brand } from "@/components/layout/brand";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-muted">
      <header className="border-b bg-background">
        <div className="market-container flex h-16 items-center justify-between lg:h-[76px]">
          <Brand />
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="my-auto flex justify-center px-4 py-8 sm:py-12">{children}</main>
    </div>
  );
}
