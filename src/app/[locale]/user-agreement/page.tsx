import { Brand } from "@/components/layout/brand";
import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/shared/back-button";

const PDF_URL = "/user-agreement.pdf";

export default function UserAgreementPage() {
  const t = useTranslations("userAgreement");

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b px-4 py-4 sm:px-8">
        <Brand />
        <h1 className="hidden text-lg font-semibold tracking-tight md:block">{t("title")}</h1>
        <a
          href={PDF_URL}
          download
          className="inline-flex items-center gap-2 text-sm font-medium text-primary"
        >
          <Download size={16} />
          {t("download")}
        </a>
      </header>
      <div className="px-5 empty:hidden">
        <BackButton />
      </div>
      <div className="flex-1 overflow-hidden">
        <object data={PDF_URL} type="application/pdf" className="h-full w-full">
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
            <p>
              {t("fallback")}{" "}
              <a href={PDF_URL} download className="font-medium text-foreground underline">
                {t("download")}
              </a>
            </p>
          </div>
        </object>
      </div>
    </div>
  );
}
