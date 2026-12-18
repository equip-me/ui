"use client";

import Image from "next/image";

import { use, useEffect } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ordersApi } from "@/lib/api/orders";
import { listingsApi } from "@/lib/api/listings";
import { organizationsApi } from "@/lib/api/organizations";
import { useAuthStore } from "@/lib/stores/auth-store";
import { OrderDetail } from "@/components/order/order-detail";
import { OrderActionsBar } from "@/components/order/order-actions-bar";
import { OrgPlaceholder } from "@/components/shared/org-placeholder";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiErrorToast } from "@/lib/hooks/use-api-error-toast";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailPage({ params }: PageProps) {
  const { id: orderId } = use(params);
  const t = useTranslations();
  const locale = useLocale();
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const toastError = useApiErrorToast();

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({ queryKey: ["chat-status", orderId] });
    };
  }, [queryClient, orderId]);

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => ordersApi.get(token!, orderId),
    enabled: !!token,
  });

  const { data: listing } = useQuery({
    queryKey: ["listing", order?.listing_id],
    queryFn: () => listingsApi.get(order!.listing_id),
    enabled: !!order?.listing_id,
    staleTime: 5 * 60 * 1000,
  });

  const { data: organization } = useQuery({
    queryKey: ["organization", order?.organization_id],
    queryFn: () => organizationsApi.get(order!.organization_id),
    enabled: !!order?.organization_id,
    staleTime: 5 * 60 * 1000,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["order", orderId] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  };

  const acceptMutation = useMutation({
    mutationFn: () => ordersApi.accept(token!, orderId),
    onSuccess: () => {
      toast.success(t("orders.accepted"));
      invalidate();
    },
    onError: (err) => toastError(err),
  });

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancel(token!, orderId),
    onSuccess: () => {
      toast.success(t("orders.canceled"));
      invalidate();
    },
    onError: (err) => toastError(err),
  });

  if (isLoading || !order) {
    return (
      <div className="market-container py-8 space-y-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const isPending = acceptMutation.isPending || cancelMutation.isPending;

  return (
    <OrderDetail
      order={order}
      listing={listing}
      actions={
        <OrderActionsBar
          order={order}
          side="renter"
          onAccept={() => acceptMutation.mutate()}
          onCancel={() => cancelMutation.mutate()}
          isPending={isPending}
        />
      }
    >
      {organization && (
        <Link
          href={`/${locale}/organizations/${organization.id}`}
          className="flex items-center gap-2.5 pt-4 border-t hover:text-primary transition-opacity"
        >
          {organization.photo?.small_url ? (
            <Image
              width={32}
              height={32}
              unoptimized
              src={organization.photo.small_url}
              alt={organization.short_name ?? organization.full_name ?? ""}
              className="size-8 rounded-full object-cover"
            />
          ) : (
            <OrgPlaceholder className="size-8" />
          )}
          <span className="text-sm font-medium">
            {organization.short_name ?? organization.full_name ?? organization.inn}
          </span>
        </Link>
      )}
    </OrderDetail>
  );
}
