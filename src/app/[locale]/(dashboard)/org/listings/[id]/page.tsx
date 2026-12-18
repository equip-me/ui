"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { Loader2, Pencil } from "lucide-react";

import { listingsApi } from "@/lib/api/listings";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useOrgStore } from "@/lib/stores/org-store";
import { useOrgGuard } from "@/lib/hooks/use-org-guard";
import { useApiErrorToast } from "@/lib/hooks/use-api-error-toast";
import { buttonVariants } from "@/components/ui/button-variants";
import { Skeleton } from "@/components/ui/skeleton";
import { EquipmentDetail } from "@/components/catalog/equipment-detail";
import { cn } from "@/lib/utils";
import { ListingStatusSelect } from "@/components/org/listing-status-select";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ordersApi } from "@/lib/api/orders";
import { OrderTable } from "@/components/order/order-table";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import type { OrderRead } from "@/types/order";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrgListingDetailPage({ params }: PageProps) {
  const { id: listingId } = use(params);
  const t = useTranslations();
  const locale = useLocale();
  const token = useAuthStore((s) => s.token);
  const orgId = useOrgStore((s) => s.currentOrg?.id);
  const { hasRole: canEdit } = useOrgGuard({ minRole: "editor" });
  const queryClient = useQueryClient();
  const toastError = useApiErrorToast();

  const { data: listing, isLoading } = useQuery({
    queryKey: ["org-listing", orgId, listingId],
    queryFn: () => listingsApi.orgGet(token!, orgId!, listingId),
    enabled: !!token && !!orgId,
  });

  async function handleStatusChange(status: "hidden" | "published" | "archived") {
    if (!token || !orgId) return;
    try {
      await listingsApi.orgUpdateStatus(token, orgId, listingId, { status });
      await queryClient.invalidateQueries({ queryKey: ["org-listing", orgId, listingId] });
      toast.success(t("orgListings.statusChanged"));
    } catch (err) {
      toastError(err);
    }
  }

  const {
    data: ordersData,
    isLoading: ordersLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["org-orders", orgId, { listing_id: listingId }],
    queryFn: ({ pageParam }) =>
      ordersApi.orgList(token!, orgId!, {
        listing_id: listingId,
        cursor: pageParam as string | null | undefined,
        limit: 10,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.has_more ? lastPage.next_cursor : undefined),
    enabled: !!token && !!orgId,
  });

  const orders = useMemo<OrderRead[]>(() => ordersData?.pages.flatMap((p) => p.items) ?? [], [ordersData]);

  if (isLoading || !listing) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="aspect-[4/3] w-full rounded-lg" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="workspace">
      <EquipmentDetail
        listing={listing}
        actions={
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <ListingStatusSelect
              currentStatus={listing.status}
              onStatusChange={handleStatusChange}
              disabled={!canEdit}
            />
            {canEdit && (
              <Link
                href={`/${locale}/org/listings/${listingId}/edit`}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
              >
                <Pencil className="size-4" />
                {t("orgListings.actions.edit")}
              </Link>
            )}
          </div>
        }
      />
      {/* Orders section */}
      <div className="mt-10">
        <h2 className="section-title mb-4">
          {t("orgOrders.listingOrders.title")}
          {orders.length > 0 && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">({orders.length})</span>
          )}
        </h2>

        {ordersLoading ? (
          <OrderTable orders={[]} variant="org-listing" isLoading detailPath={() => ""} />
        ) : orders.length === 0 ? (
          <EmptyState message={t("orgOrders.listingOrders.empty")} />
        ) : (
          <>
            <OrderTable
              orders={orders}
              variant="org-listing"
              detailPath={(id) => `/${locale}/org/orders/${id}`}
            />
            {hasNextPage && (
              <div className="flex justify-center pt-4">
                <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                  {isFetchingNextPage && <Loader2 className="size-4 mr-2 animate-spin" />}
                  {t("common.loadMore")}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
