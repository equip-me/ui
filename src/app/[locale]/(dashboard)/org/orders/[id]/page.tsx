"use client";

import { use, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ordersApi } from "@/lib/api/orders";
import { listingsApi } from "@/lib/api/listings";
import { usersApi } from "@/lib/api/users";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useOrgStore } from "@/lib/stores/org-store";
import { OrderDetail } from "@/components/order/order-detail";
import { OrderActionsBar } from "@/components/order/order-actions-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api/client";
import { useApiErrorToast } from "@/lib/hooks/use-api-error-toast";
import type { OrderOfferFormData } from "@/lib/validators/order";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrgOrderDetailPage({ params }: PageProps) {
  const { id: orderId } = use(params);
  const t = useTranslations();
  const token = useAuthStore((s) => s.token);
  const orgId = useOrgStore((s) => s.currentOrg?.id) ?? "";
  const queryClient = useQueryClient();
  const toastError = useApiErrorToast();

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({ queryKey: ["chat-status", orderId] });
    };
  }, [queryClient, orderId]);

  const { data: order, isLoading } = useQuery({
    queryKey: ["org-order", orgId, orderId],
    queryFn: () => ordersApi.orgGet(token!, orgId, orderId),
    enabled: !!token && !!orgId,
  });

  const { data: listing } = useQuery({
    queryKey: ["listing", order?.listing_id],
    queryFn: () => listingsApi.get(order!.listing_id),
    enabled: !!order?.listing_id,
    staleTime: 5 * 60 * 1000,
  });

  const { data: requester } = useQuery({
    queryKey: ["user", order?.requester_id],
    queryFn: () => usersApi.getById(order!.requester_id),
    enabled: !!order?.requester_id,
    staleTime: 5 * 60 * 1000,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["org-order", orgId, orderId] });
    queryClient.invalidateQueries({ queryKey: ["org-orders", orgId] });
    if (order?.listing_id) {
      queryClient.invalidateQueries({ queryKey: ["reservations", order.listing_id] });
    }
  };

  const offerMutation = useMutation({
    mutationFn: (data: OrderOfferFormData) =>
      ordersApi.orgOffer(token!, orgId, orderId, {
        offered_cost: data.offered_cost,
        offered_start_date: data.offered_start_date,
        offered_end_date: data.offered_end_date,
      }),
    onSuccess: () => {
      toast.success(t("orgOrders.offered"));
      invalidate();
    },
    onError: (err) => toastError(err),
  });

  const approveMutation = useMutation({
    mutationFn: () => ordersApi.orgApprove(token!, orgId, orderId),
    onSuccess: () => {
      toast.success(t("orgOrders.approved"));
      invalidate();
    },
    onError: (err) => {
      if (err instanceof ApiRequestError && err.status === 409) {
        toast.error(t("orgOrders.approveError"));
      } else {
        toastError(err);
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.orgCancel(token!, orgId, orderId),
    onSuccess: () => {
      toast.success(t("orgOrders.canceled"));
      invalidate();
    },
    onError: (err) => toastError(err),
  });

  if (isLoading || !order) {
    return (
      <div className="workspace">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const isPending = offerMutation.isPending || approveMutation.isPending || cancelMutation.isPending;

  return (
    <OrderDetail
      order={order}
      listing={listing}
      orgId={orgId}
      actions={
        <OrderActionsBar
          order={order}
          side="org"
          onOffer={(data) => offerMutation.mutate(data)}
          onApprove={() => approveMutation.mutate()}
          onCancel={() => cancelMutation.mutate()}
          isPending={isPending}
        />
      }
    >
      {requester && (
        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground mb-1">{t("orgOrders.detail.requester")}</p>
          <p className="font-medium">
            {requester.name} {requester.surname}
          </p>
          <p className="text-sm text-muted-foreground">{requester.email}</p>
          {requester.phone && <p className="text-sm text-muted-foreground">{requester.phone}</p>}
        </div>
      )}
    </OrderDetail>
  );
}
