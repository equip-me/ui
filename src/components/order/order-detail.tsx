"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { ChatPanel } from "@/components/chat/chat-panel";
import { BackButton } from "@/components/shared/back-button";
import { EquipmentPlaceholder } from "@/components/shared/equipment-placeholder";
import { formatCost, formatDate } from "@/lib/utils";
import type { OrderRead } from "@/types/order";
import type { ListingRead } from "@/types/listing";
import { OrderStatusStepper } from "./order-status-stepper";
import { OfferDetails } from "./offer-details";

interface OrderDetailProps {
  order: OrderRead;
  listing?: ListingRead;
  orgId?: string;
  actions: React.ReactNode;
  children: React.ReactNode;
}

export function OrderDetail({ order, listing, orgId, actions, children }: OrderDetailProps) {
  const locale = useLocale();
  const t = useTranslations();
  const orgSide = orgId !== undefined;
  const prefix = orgSide ? "orgOrders" : "orders";
  const chat = {
    orderId: order.id,
    side: orgSide ? "organization" : "requester",
    orgId,
    translationPrefix: prefix,
  } as const;
  const photo = listing?.photos[0]?.small_url;
  return (
    <article
      className={orgSide ? "workspace max-lg:pb-24" : "market-container space-y-6 pt-6 pb-24 lg:pb-12"}
    >
      <div className="space-y-2">
        <BackButton />
        <h1 className="page-title">
          {t("orders.detail.title")} <span className="text-muted-foreground">#{order.id.slice(0, 8)}</span>
        </h1>
      </div>
      <div className="panel py-4">
        <OrderStatusStepper status={order.status} />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="order-last space-y-5 lg:order-first">
            <div className="panel space-y-4 wrap-anywhere">
              {listing && (
                <Link
                  href={`/${locale}${orgSide ? "/org" : ""}/listings/${listing.id}`}
                  className="group flex items-center gap-4"
                >
                  {photo ? (
                    <Image
                      src={photo}
                      alt=""
                      unoptimized
                      width={88}
                      height={66}
                      className="h-16 w-20 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <EquipmentPlaceholder className="h-16 w-20 shrink-0 rounded-lg" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug tracking-tight group-hover:text-primary">
                      {listing.name}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">{listing.category.name}</p>
                  </div>
                  <ChevronRight size={18} className="text-muted-foreground group-hover:text-primary" />
                </Link>
              )}
              {children}
              <dl className="grid gap-4 border-t pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="mb-1 text-muted-foreground">{t(`${prefix}.detail.requestedDates`)}</dt>
                  <dd className="font-medium">
                    {formatDate(order.requested_start_date, locale)} –{" "}
                    {formatDate(order.requested_end_date, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-muted-foreground">{t(`${prefix}.detail.estimatedCost`)}</dt>
                  <dd className="text-lg font-semibold">
                    {order.estimated_cost ? `${formatCost(order.estimated_cost)} ₽` : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-muted-foreground">{t(`${prefix}.detail.created`)}</dt>
                  <dd>{formatDate(order.created_at, locale)}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-muted-foreground">{t(`${prefix}.detail.orderId`)}</dt>
                  <dd className="font-mono">#{order.id.slice(0, 8)}</dd>
                </div>
              </dl>
            </div>
          </div>
          <OfferDetails order={order} />
          <div className="order-first empty:hidden lg:order-last">{actions}</div>
        </div>
        <ChatPanel {...chat} />
      </div>
    </article>
  );
}
