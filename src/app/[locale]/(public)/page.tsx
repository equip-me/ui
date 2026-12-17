import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, ChevronRight, Search } from "lucide-react";

import { listingsApi } from "@/lib/api/listings";
import { organizationsApi } from "@/lib/api/organizations";
import { OrgPlaceholder } from "@/components/shared/org-placeholder";
import { EquipmentGrid, GridSkeleton } from "@/components/catalog/equipment-grid";

const heading = "text-[23px] font-semibold leading-tight tracking-[-0.035em] sm:text-[30px]";
const textLink =
  "inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline underline-offset-4 sm:text-[15px]";

async function CategoryLinks() {
  const categories = await listingsApi.categories().catch(() => []);
  const popular = categories.filter((item) => item.listing_count > 0).slice(0, 3);
  return (
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-slate-700 dark:text-slate-200">
      {popular.map((item) => (
        <Link
          key={item.id}
          href={{ pathname: "/listings", query: { category_id: item.id } }}
          className="[&:nth-child(3)]:max-[1080px]:hidden underline decoration-dashed decoration-slate-400 underline-offset-4 hover:text-primary"
        >
          {item.name}
        </Link>
      ))}
    </div>
  );
}

async function RecentListings() {
  const t = await getTranslations();
  const response = await listingsApi.list({ limit: 12 }).catch(() => null);
  if (!response) return <p role="alert">{t("market.failed")}</p>;
  if (!response.items.length) return <p className="text-muted-foreground">{t("common.comingSoon")}</p>;
  return <EquipmentGrid listings={response.items} home />;
}

async function Organizations() {
  const t = await getTranslations();
  const response = await organizationsApi.list({ limit: 6 }).catch(() => null);
  if (!response?.items.length) return null;
  return (
    <section className="market-container py-10 sm:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className={heading}>{t("home.topOrganizations")}</h2>
        <Link href="/organizations" className={textLink}>
          {t("market.allOrgs")} <ArrowRight size={17} />
        </Link>
      </div>
      <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {response.items.map((org) => (
          <Link
            key={org.id}
            href={`/organizations/${org.id}`}
            className="group flex items-center gap-4 border-t py-5"
          >
            {org.photo?.small_url ? (
              <Image
                src={org.photo.small_url}
                alt=""
                width={48}
                height={48}
                unoptimized
                className="size-12 rounded-lg object-contain"
              />
            ) : (
              <OrgPlaceholder className="size-12 rounded-lg" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium group-hover:text-primary">
                {org.short_name || org.full_name || org.inn}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("market.orgCount", { count: org.published_listing_count })}
              </p>
            </div>
            <ChevronRight size={17} className="text-muted-foreground group-hover:text-primary" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const t = await getTranslations();
  const locale = await getLocale();
  return (
    <>
      <section className="market-hero">
        <Image src="/quarry.webp" alt="" width={2061} height={763} preload unoptimized />
        <div className="market-container relative">
          <h1 className="text-[clamp(1.625rem,7.5vw,2.375rem)] md:text-[clamp(1.875rem,4vw,3.5rem)] leading-[1.09] font-semibold tracking-[-0.04em]">
            {t("home.hero.line1")}
            <br />
            {t("home.hero.line2")}
          </h1>
          <form
            action={`/${locale}/listings`}
            role="search"
            className="mt-6 flex h-14 items-center gap-3 rounded-xl border border-slate-300/70 bg-background p-1.5 pl-4 shadow-[0_3px_10px_#1228500c] focus-within:ring-2 focus-within:ring-primary sm:mt-8 sm:h-16 sm:pl-5 dark:border-input"
          >
            <Search size={21} className="shrink-0 text-muted-foreground" />
            <input
              type="search"
              name="search"
              aria-label={t("common.search")}
              placeholder={t("market.homeSearch")}
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="h-full rounded-lg bg-primary px-5 text-[15px] font-semibold text-primary-foreground hover:brightness-95 sm:px-8"
            >
              {t("market.find")}
            </button>
          </form>
          <div className="hidden min-h-10 md:flow-root">
            <Suspense>
              <CategoryLinks />
            </Suspense>
          </div>
        </div>
      </section>
      <section className="market-container pt-8 pb-10 sm:pt-11 sm:pb-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
          <h2 className={heading}>{t("home.latestListings")}</h2>
          <Link href="/listings" className={textLink}>
            {t("home.exploreCatalog")} <ArrowRight size={18} />
          </Link>
        </div>
        <Suspense fallback={<GridSkeleton home />}>
          <RecentListings />
        </Suspense>
      </section>
      <div className="bg-muted">
        <div className="market-container grid gap-8 py-10 md:grid-cols-2 md:gap-16">
          {(["ctaSearch", "ctaRent"] as const).map((key) => (
            <section key={key} className="flex flex-col items-start">
              <h2 className="text-xl font-semibold tracking-tight">{t(`home.${key}`)}</h2>
              <p className="mt-2 mb-5 text-[15px] text-muted-foreground">{t(`home.${key}Desc`)}</p>
              <Link
                href={key === "ctaSearch" ? "/listings" : "/organizations/new"}
                className={`${textLink} mt-auto`}
              >
                {t(key === "ctaSearch" ? "nav.catalog" : "nav.createOrg")} <ArrowRight size={17} />
              </Link>
            </section>
          ))}
        </div>
      </div>
      <Suspense>
        <Organizations />
      </Suspense>
      <section className="market-container flex flex-wrap items-center justify-between gap-6 border-t py-10">
        <h2 className={heading}>{t("home.partners")}</h2>
        <div className="flex flex-wrap items-center gap-8 sm:gap-16">
          {[
            {
              src: "/partners/fsi.webp",
              width: 605,
              height: 413,
              href: "https://fasie.ru/?ysclid=mnnd0kqe1x242687024",
              alt: "Фонд содействия инновациям",
            },
            {
              src: "/partners/intc.webp",
              width: 500,
              height: 500,
              href: "https://i.moscow/innovacionnyy-nauchno-tehnologicheskiy-centr-mgu-vorobevy-gory",
              alt: "ИНТЦ МГУ Воробьёвы горы",
            },
            {
              src: "/partners/ef.webp",
              width: 577,
              height: 433,
              href: "https://www.econ.msu.ru/?ysclid=mnnd05ppbg247590508",
              alt: "Экономический факультет МГУ",
            },
          ].map((partner) => (
            <a
              key={partner.src}
              href={partner.href}
              target="_blank"
              rel="noopener noreferrer"
              className="grayscale opacity-60 transition-all duration-300 hover:grayscale-0 hover:opacity-100 dark:grayscale-0 dark:opacity-100"
            >
              <Image
                src={partner.src}
                alt={partner.alt}
                width={partner.width}
                height={partner.height}
                className="h-12 w-auto object-contain sm:h-16 dark:[filter:drop-shadow(1px_0_0_white)_drop-shadow(-1px_0_0_white)_drop-shadow(0_1px_0_white)_drop-shadow(0_-1px_0_white)]"
              />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
