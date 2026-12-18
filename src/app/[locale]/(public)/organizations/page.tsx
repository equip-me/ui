"use client";

import { useMemo, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";

import { organizationsApi } from "@/lib/api/organizations";
import { SearchBar } from "@/components/catalog/search-bar";
import { CursorPagination } from "@/components/shared/cursor-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { OrgPlaceholder } from "@/components/shared/org-placeholder";
import { Skeleton } from "@/components/ui/skeleton";
import type { OrganizationListRead } from "@/types/organization";

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border p-4">
          <Skeleton className="size-12 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function OrganizationsPage() {
  const t = useTranslations();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.get("search") ?? "";
  const [search, setSearch] = useState(query);
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const updateSearch = useCallback(
    (value: string) => {
      const params = new URLSearchParams();
      if (value) params.set("search", value);
      const qs = params.toString();
      window.history.replaceState(null, "", pathname + (qs ? "?" + qs : ""));
    },
    [pathname],
  );

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ["organizations", { search: search || undefined }],
    queryFn: ({ pageParam }) =>
      organizationsApi.list({
        search: search || undefined,
        cursor: pageParam as string | null | undefined,
        limit: 18,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.has_more ? lastPage.next_cursor : undefined),
  });

  const organizations = useMemo<OrganizationListRead[]>(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data],
  );

  return (
    <div className="market-container pt-6 pb-14">
      <nav className="mb-3 flex items-center gap-2 text-[13px] text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          {t("nav.home")}
        </Link>
        <ChevronRight size={14} />
        <span aria-current="page">{t("nav.organizations")}</span>
      </nav>
      <h1 className="page-title mb-6 sm:mb-8">{t("organizations.title")}</h1>

      <div className="mb-6 max-w-xl">
        <SearchBar placeholder={t("organizations.search")} value={query} onChange={updateSearch} />
      </div>

      {isLoading ? (
        <SkeletonGrid />
      ) : organizations.length === 0 ? (
        <EmptyState
          message={
            search ? t("organizations.noResultsSearch", { query: search }) : t("organizations.noResults")
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {organizations.map((org) => {
              const displayName = org.short_name ?? org.full_name ?? org.inn;
              return (
                <Link
                  key={org.id}
                  href={`/organizations/${org.id}`}
                  className="group flex min-w-0 items-center gap-4 rounded-xl border bg-background p-5 transition-colors hover:border-primary/50 sm:py-7"
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                    {org.photo?.small_url ? (
                      <Image
                        src={org.photo.small_url}
                        alt={displayName}
                        fill
                        unoptimized
                        className="object-contain"
                        sizes="56px"
                      />
                    ) : (
                      <OrgPlaceholder className="h-full w-full" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold tracking-tight wrap-anywhere group-hover:text-primary">
                      {displayName}
                    </p>
                    {org.published_listing_count > 0 && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {t("market.orgCount", { count: org.published_listing_count })}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
          <CursorPagination
            hasMore={hasNextPage ?? false}
            isLoading={isFetchingNextPage}
            onLoadMore={fetchNextPage}
          />
        </>
      )}
    </div>
  );
}
