"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  ArrowDownUp,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { listingsApi } from "@/lib/api/listings";
import type { CatalogFilters } from "@/lib/validators/listing";
import { ActiveFilters, CatalogFilters as FilterPanel } from "@/components/catalog/catalog-filters";
import { filterQuery, readFilters, requestParams } from "@/components/catalog/catalog-params";
import { EquipmentGrid, GridSkeleton } from "@/components/catalog/equipment-grid";
import { CursorPagination } from "@/components/shared/cursor-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function updateFilters(partial: Partial<CatalogFilters> | null) {
  // Merge against the current URL even when multiple controls change before a render.
  const current = readFilters(new URLSearchParams(window.location.search));
  const query = partial ? filterQuery({ ...current, ...partial }) : "";
  if (window.scrollY > 160) window.scrollTo(0, 0);
  window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : ""));
}

function Results({ filters, rows }: { filters: CatalogFilters; rows: boolean }) {
  const t = useTranslations();
  const [applied, setApplied] = useState(filters);
  useEffect(() => {
    const timer = setTimeout(() => setApplied(filters), 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const params = { ...requestParams(applied), limit: 18 };
  const query = useInfiniteQuery({
    queryKey: ["listings", params],
    queryFn: ({ pageParam }) => listingsApi.list({ ...params, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.has_more ? lastPage.next_cursor : undefined),
  });
  const listings = query.data?.pages.flatMap((page) => page.items) ?? [];

  if (query.isLoading) return <GridSkeleton rows={rows} />;
  if (query.isError && !query.data) {
    return (
      <EmptyState
        message={t("market.failed")}
        ctaLabel={t("common.retry")}
        onCtaClick={() => query.refetch()}
      />
    );
  }
  if (!listings.length) {
    return (
      <div role="status" className="rounded-xl bg-muted px-5 text-center wrap-anywhere">
        <EmptyState
          message={
            applied.search ? t("catalog.noResultsSearch", { query: applied.search }) : t("catalog.noResults")
          }
          ctaLabel={filterQuery(applied) ? t("common.clearFilters") : undefined}
          onCtaClick={() => updateFilters(null)}
        />
      </div>
    );
  }
  return (
    <>
      <EquipmentGrid listings={listings} rows={rows} />
      {query.isFetchNextPageError ? (
        <EmptyState
          message={t("market.failed")}
          ctaLabel={t("common.retry")}
          onCtaClick={() => query.fetchNextPage()}
        />
      ) : (
        <CursorPagination
          hasMore={query.hasNextPage}
          isLoading={query.isFetchingNextPage}
          onLoadMore={query.fetchNextPage}
        />
      )}
    </>
  );
}

export default function CatalogPage() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  const [rows, setRows] = useState(false);
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => listingsApi.categories(),
    staleTime: 5 * 60 * 1000,
  });

  const panel = (
    <FilterPanel
      filters={filters}
      categories={categories.data ?? []}
      categoriesError={categories.isError}
      retry={() => categories.refetch()}
      onChange={updateFilters}
    />
  );
  const reset = Object.keys(filters).length > 0 && (
    <button onClick={() => updateFilters(null)} className="text-sm font-medium text-primary hover:underline">
      {t("market.reset")}
    </button>
  );
  const count =
    (filters.category_ids?.length ?? 0) +
    Object.keys(filters).filter((key) => !["search", "order_by", "category_ids"].includes(key)).length;
  return (
    <div className="market-container pb-16">
      <nav className="flex items-center gap-2 pt-6 text-[13px] text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronRight size={14} />
        <span aria-current="page">{t("nav.catalog")}</span>
      </nav>
      <h1 className="mt-3 mb-6 text-[28px] leading-tight font-semibold tracking-[-0.035em] sm:mb-8 sm:text-[36px]">
        {t("catalog.title")}
      </h1>
      <div className="flex items-start gap-8">
        <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] w-[284px] shrink-0 overflow-y-auto rounded-xl border px-5 pb-4 lg:block">
          <div className="mb-5 flex items-center gap-2.5 border-b py-5">
            <SlidersHorizontal size={18} />
            <h2 className="mr-auto text-lg font-semibold tracking-tight">{t("catalog.filters")}</h2>
            {reset}
          </div>
          {panel}
        </aside>
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <div
              role="search"
              className="flex h-12 w-full items-center gap-3 rounded-lg border border-input px-4 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary sm:w-auto sm:flex-1"
            >
              <Search size={20} className="shrink-0 text-muted-foreground" />
              <input
                type="text"
                aria-label={t("common.search")}
                placeholder={t("market.search")}
                value={filters.search ?? ""}
                className="h-full min-w-0 flex-1 text-base outline-none placeholder:text-muted-foreground md:text-[15px]"
                onChange={(event) => updateFilters({ search: event.target.value || undefined })}
              />
              {filters.search && (
                <button aria-label={t("market.clear")} onClick={() => updateFilters({ search: undefined })}>
                  <X size={18} />
                </button>
              )}
            </div>
            <Sheet>
              <SheetTrigger className="flex h-11 items-center gap-2 rounded-lg border border-input px-3 text-sm font-medium sm:h-12 lg:hidden">
                <SlidersHorizontal size={16} /> {t("catalog.filters")} {count > 0 && `(${count})`}
              </SheetTrigger>
              <SheetContent side="bottom" className="market max-h-[90dvh] gap-0 rounded-t-2xl">
                <SheetHeader className="flex-row items-center gap-5 border-b pr-14">
                  <SheetTitle>{t("catalog.filters")}</SheetTitle>
                  {reset}
                </SheetHeader>
                <div className="overflow-y-auto p-5">{panel}</div>
                <div className="border-t p-4">
                  <SheetClose className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground">
                    {t("market.results")}
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <ArrowDownUp
                size={17}
                className="pointer-events-none absolute top-1/2 left-3.5 hidden -translate-y-1/2 sm:block"
              />
              <select
                aria-label={t("catalog.sort.label")}
                className="h-11 w-full appearance-none truncate rounded-lg border border-input bg-background pr-8 pl-3 text-sm font-medium sm:h-12 sm:w-[218px] sm:pl-10"
                value={filters.order_by ?? "-updated_at"}
                onChange={(e) => updateFilters({ order_by: e.target.value as CatalogFilters["order_by"] })}
              >
                <option value="-updated_at">{t("catalog.sort.newest")}</option>
                <option value="price">{t("catalog.sort.priceAsc")}</option>
                <option value="-price">{t("catalog.sort.priceDesc")}</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
              />
            </div>
            <div className="hidden h-12 rounded-lg border border-input p-1 text-muted-foreground md:flex">
              {[LayoutGrid, List].map((Icon, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={rows === (index === 1)}
                  aria-label={t(index ? "market.list" : "market.grid")}
                  onClick={() => setRows(index === 1)}
                  className="grid w-10 place-items-center rounded-md hover:text-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
                >
                  <Icon size={19} />
                </button>
              ))}
            </div>
          </div>
          <ActiveFilters filters={filters} categories={categories.data ?? []} onChange={updateFilters} />
          <Results filters={filters} rows={rows} />
        </div>
      </div>
    </div>
  );
}
