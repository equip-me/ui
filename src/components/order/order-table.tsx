"use client";

import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { EquipmentPlaceholder } from "@/components/shared/equipment-placeholder";
import { OrderStatusBadge } from "./order-status-badge";
import { UnreadBadge } from "./unread-badge";
import { listingsApi } from "@/lib/api/listings";
import { usersApi } from "@/lib/api/users";
import { formatCost, formatDate } from "@/lib/utils";
import type { OrderRead } from "@/types/order";

type OrderTableVariant = "renter" | "org" | "org-listing";

interface OrderTableProps {
  orders: OrderRead[];
  variant: OrderTableVariant;
  isLoading?: boolean;
  detailPath: (orderId: string) => string;
}

export function OrderTable({ orders, variant, isLoading, detailPath }: OrderTableProps) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();

  if (isLoading) return <OrderTableSkeleton />;

  const showListing = variant !== "org-listing";
  const showRequester = variant === "org" || variant === "org-listing";
  const tPrefix = variant === "renter" ? "orders" : "orgOrders";

  return (
    <>
      {/* Desktop table */}
      <div className="table-frame hidden lg:block">
        <table>
          <thead>
            <tr className="border-b">
              {showListing && <th>{t(`${tPrefix}.columns.listing`)}</th>}
              {showRequester && <th>{t(`${tPrefix}.columns.requester`)}</th>}
              <th>{t(`${tPrefix}.columns.status`)}</th>
              <th>{t(`${tPrefix}.columns.dates`)}</th>
              <th>{t(`${tPrefix}.columns.cost`)}</th>
              <th>{t(`${tPrefix}.columns.id`)}</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="hover:bg-muted/70 transition-colors cursor-pointer"
                onClick={() => router.push(detailPath(order.id))}
              >
                {showListing && (
                  <td>
                    <ListingCell listingId={order.listing_id} />
                  </td>
                )}
                {showRequester && (
                  <td>
                    <RequesterCell requesterId={order.requester_id} />
                  </td>
                )}
                <td>
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="text-muted-foreground tabular-nums min-w-32 2xl:whitespace-nowrap">
                  {formatDate(order.requested_start_date, locale)} —{" "}
                  {formatDate(order.requested_end_date, locale)}
                </td>
                <td className="whitespace-nowrap font-semibold tabular-nums">
                  <OrderCost order={order} />
                </td>
                <td className="text-muted-foreground text-xs font-mono whitespace-nowrap">
                  <Link
                    className="hover:text-primary"
                    href={detailPath(order.id)}
                    onClick={(event) => event.stopPropagation()}
                  >
                    #{order.id.slice(0, 8)}
                  </Link>
                </td>
                <td>
                  <UnreadBadge orderId={order.id} variant={variant} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 lg:hidden">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={detailPath(order.id)}
            className="block space-y-4 rounded-xl border bg-background p-4 hover:border-primary/50"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground">#{order.id.slice(0, 8)}</span>
              <div className="flex items-center gap-2">
                <UnreadBadge orderId={order.id} variant={variant} />
                <OrderStatusBadge status={order.status} />
              </div>
            </div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {showListing && <ListingCell listingId={order.listing_id} />}
                {showRequester && <RequesterCell requesterId={order.requester_id} />}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm text-muted-foreground">
              <span>
                {formatDate(order.requested_start_date, locale)} —{" "}
                {formatDate(order.requested_end_date, locale)}
              </span>
              <span className="font-medium text-foreground">
                <OrderCost order={order} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

function ListingCell({ listingId }: { listingId: string }) {
  const { data: listing } = useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => listingsApi.get(listingId),
    staleTime: 5 * 60 * 1000,
  });

  if (!listing) return <Skeleton className="h-4 w-32" />;

  return (
    <div className="flex items-center gap-2.5">
      {listing.photos[0]?.small_url ? (
        <Image
          width={44}
          height={44}
          unoptimized
          src={listing.photos[0].small_url}
          alt={listing.name}
          className="size-11 rounded-lg object-cover shrink-0"
        />
      ) : (
        <EquipmentPlaceholder className="size-11 rounded-lg shrink-0" />
      )}
      <span className="font-medium wrap-anywhere">{listing.name}</span>
    </div>
  );
}

function RequesterCell({ requesterId }: { requesterId: string }) {
  const { data: user } = useQuery({
    queryKey: ["user", requesterId],
    queryFn: () => usersApi.getById(requesterId),
    staleTime: 5 * 60 * 1000,
  });

  if (!user) return <Skeleton className="h-4 w-24" />;

  return (
    <span className="text-sm wrap-anywhere">
      {user.name} {user.surname}
    </span>
  );
}

function OrderCost({ order }: { order: OrderRead }) {
  const cost = order.offered_cost ?? order.estimated_cost;
  if (!cost) return "—";
  return `${formatCost(cost)} ₽`;
}

function OrderTableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3 rounded-lg border">
          <Skeleton className="size-11 rounded-lg shrink-0" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
