"use client";

import { useHydrated } from "@/lib/hooks/use-hydrated";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { useAuthStore } from "@/lib/stores/auth-store";
import { AvatarSection } from "@/components/settings/avatar-section";
import { ProfileForm } from "@/components/settings/profile-form";
import { PasswordForm } from "@/components/settings/password-form";

export default function SettingsPage() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hydrated = useHydrated();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(`/${locale}/login`);
    }
  }, [hydrated, isAuthenticated, locale, router]);

  if (!hydrated || !isAuthenticated) return null;

  return (
    <div className="market-container py-8">
      <h1 className="page-title mb-7">{t("settings.title")}</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="min-w-0 space-y-6">
          <AvatarSection />
          <ProfileForm />
        </div>
        <PasswordForm />
      </div>
    </div>
  );
}
