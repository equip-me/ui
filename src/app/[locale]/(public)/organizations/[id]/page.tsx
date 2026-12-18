"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { CheckCircle, Mail, Phone } from "lucide-react";

import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { EquipmentGrid, GridSkeleton } from "@/components/catalog/equipment-grid";
import { CategoryFilter } from "@/components/catalog/category-filter";
import { CursorPagination } from "@/components/shared/cursor-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { BackButton } from "@/components/shared/back-button";
import { OrgPlaceholder } from "@/components/shared/org-placeholder";
import { organizationsApi } from "@/lib/api/organizations";
import { listingsApi } from "@/lib/api/listings";
import type { ListingCategoryRead } from "@/types/listing";
import type { ListingRead } from "@/types/listing";

function OrgProfileSkeleton() {
  return (
    <div className="market-container grid items-start gap-8 py-8 lg:grid-cols-[284px_1fr]">
      <Skeleton className="h-60 rounded-xl" />
      <GridSkeleton />
    </div>
  );
}

export default function OrgProfilePage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Fetch org
  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ["organization", id],
    queryFn: () => organizationsApi.get(id),
    staleTime: 60 * 1000,
  });

  // Fetch categories
  const { data: categories = [] } = useQuery<ListingCategoryRead[]>({
    queryKey: ["org-categories", id],
    queryFn: () => organizationsApi.categories(id),
    staleTime: 60 * 1000,
  });

  // Fetch listings (infinite)
  const {
    data: listingsData,
    isLoading: listingsLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["listings", { organization_id: id, category_id: selectedCategories }],
    queryFn: ({ pageParam }) =>
      listingsApi.list({
        organization_id: id,
        category_id: selectedCategories.length ? selectedCategories : undefined,
        cursor: pageParam as string | null | undefined,
        limit: 20,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.has_more ? lastPage.next_cursor : undefined),
    staleTime: 30 * 1000,
  });

  const listings = useMemo<ListingRead[]>(
    () => listingsData?.pages.flatMap((p) => p.items) ?? [],
    [listingsData],
  );

  if (orgLoading) {
    return <OrgProfileSkeleton />;
  }

  if (!org) {
    return null;
  }

  const orgDisplayName = org.short_name ?? org.full_name ?? org.inn;

  return (
    <div className="market-container pt-6 pb-14">
      <div className="mb-5 empty:hidden">
        <BackButton />
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start gap-8">
        {/* Sidebar — org info */}
        <div className="panel space-y-5 wrap-anywhere lg:w-[284px] lg:shrink-0 lg:sticky lg:top-24">
          {/* Photo + name */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            {org.photo?.medium_url ? (
              <Image
                width={80}
                height={80}
                unoptimized
                src={org.photo.medium_url}
                alt={orgDisplayName}
                className="size-20 rounded-lg object-contain"
              />
            ) : (
              <OrgPlaceholder className="size-20 rounded-lg" />
            )}
            <h1 className="mt-4 text-[22px] font-semibold leading-tight tracking-tight">{orgDisplayName}</h1>
            {org.status === "verified" && (
              <div className="mt-1 flex items-center gap-1 text-sm text-emerald-600">
                <CheckCircle className="h-4 w-4" />
                <span>{t("org.verified")}</span>
              </div>
            )}
            {org.legal_address && <p className="mt-2 text-sm text-muted-foreground">{org.legal_address}</p>}
          </div>

          {/* Contacts */}
          {org.contacts.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-semibold">{t("org.contacts")}</h2>
              {org.contacts.map((contact) => (
                <div key={contact.id} className="border-t pt-4">
                  <p className="mb-1.5 text-sm font-medium">{contact.display_name}</p>
                  {contact.phone && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <a className="hover:text-primary" href={`tel:${contact.phone}`}>
                        {contact.phone}
                      </a>
                    </div>
                  )}
                  {contact.email && (
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <a className="hover:text-primary" href={`mailto:${contact.email}`}>
                        {contact.email}
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main — listings */}
        <div className="min-w-0 flex-1">
          <h2 className="section-title mb-4">{t("org.listings")}</h2>

          {categories.length > 0 && (
            <div className="mb-5">
              <CategoryFilter
                categories={categories}
                selected={selectedCategories}
                onChange={setSelectedCategories}
              />
            </div>
          )}

          {listingsLoading ? (
            <GridSkeleton />
          ) : listings.length === 0 ? (
            <EmptyState message={t("org.noListings")} />
          ) : (
            <>
              <EquipmentGrid listings={listings} />
              <CursorPagination
                hasMore={hasNextPage ?? false}
                isLoading={isFetchingNextPage}
                onLoadMore={fetchNextPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
