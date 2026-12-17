"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Images } from "lucide-react";
import { EquipmentPlaceholder } from "@/components/shared/equipment-placeholder";
import { services } from "./catalog-params";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatCost } from "@/lib/utils";
import type { ListingRead } from "@/types/listing";

interface GridOptions {
  home?: boolean;
  rows?: boolean;
}

function gridClass({ home, rows }: GridOptions) {
  return cn(
    "grid gap-4 sm:gap-5",
    !rows && "sm:grid-cols-2 xl:grid-cols-3",
    home && "lg:grid-cols-3 xl:grid-cols-4",
  );
}

export function GridSkeleton(options: GridOptions) {
  return (
    <div className={gridClass(options)} aria-hidden>
      {Array.from({ length: options.home ? 4 : 6 }, (_, i) => (
        <Skeleton key={i} className={cn("h-36 rounded-xl", !options.rows && "sm:h-[335px]")} />
      ))}
    </div>
  );
}

function EquipmentCard({ listing, rows, eager }: { listing: ListingRead; rows?: boolean; eager: boolean }) {
  const t = useTranslations();
  const [index, setIndex] = useState(0);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const photos = [...listing.photos]
    .sort((a, b) => a.position - b.position)
    .map((photo) => photo.medium_url || photo.large_url || photo.small_url)
    .filter((url): url is string => !!url && !unavailable.includes(url));
  const activeIndex = index < photos.length ? index : 0;
  const src = photos[activeIndex];

  return (
    <Link
      href={`/listings/${listing.id}`}
      className={cn(
        "group flex min-w-0 overflow-hidden rounded-xl border bg-background transition-[border-color,box-shadow] hover:border-input hover:shadow-[0_4px_16px_#19365312]",
        !rows && "sm:flex-col",
      )}
    >
      <div
        className={cn(
          "relative min-h-32 w-[34%] shrink-0 overflow-hidden bg-muted",
          rows ? "sm:aspect-[3/2] sm:w-56" : "sm:aspect-[1.65] sm:w-full",
        )}
        onMouseMove={(event) => {
          if (photos.length < 2) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const position = (event.clientX - rect.left) / rect.width;
          setIndex(Math.max(0, Math.min(Math.floor(position * photos.length), photos.length - 1)));
        }}
        onMouseLeave={() => setIndex(0)}
      >
        {src ? (
          <Image
            src={src}
            alt=""
            fill
            unoptimized
            loading={eager ? "eager" : "lazy"}
            className="object-cover"
            onError={() => setUnavailable((failed) => [...failed, src])}
          />
        ) : (
          <EquipmentPlaceholder className="absolute inset-0" />
        )}
        {photos.length > 1 && (
          <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white sm:bottom-3 sm:left-3">
            <Images size={14} />
            <span aria-hidden>
              {activeIndex > 0 && `${activeIndex + 1}/`}
              {photos.length}
            </span>
            <span className="sr-only">{t("market.photos", { count: photos.length })}</span>
          </span>
        )}
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col justify-between gap-3 p-3.5 sm:gap-5 sm:p-[18px]",
          rows && "md:flex-row md:items-center md:px-6 md:[&_h3]:line-clamp-none",
        )}
      >
        <div>
          <p className="line-clamp-1 text-xs text-muted-foreground sm:text-[13px]">{listing.category.name}</p>
          <h3 className="mt-1.5 line-clamp-3 text-sm leading-snug font-semibold tracking-[-0.015em] wrap-anywhere group-hover:text-primary sm:line-clamp-2 sm:text-base">
            {listing.name}
          </h3>
          {rows && (
            <p className="mt-2 hidden text-sm text-muted-foreground md:block">
              {services
                .filter(([key]) => listing[key])
                .map(([, label]) => t(label))
                .join(" · ")}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-2">
          <p className="text-lg font-semibold leading-tight tracking-tight sm:text-xl">
            {formatCost(listing.price)} ₽{" "}
            <span className="text-[13px] font-normal tracking-normal text-muted-foreground sm:text-sm">
              {t("market.daily")}
            </span>
          </p>
          <ArrowUpRight className="hidden size-[18px] text-muted-foreground group-hover:text-primary sm:block" />
        </div>
      </div>
    </Link>
  );
}

export function EquipmentGrid({ listings, ...options }: GridOptions & { listings: ListingRead[] }) {
  return (
    <div className={gridClass(options)}>
      {listings.map((listing, i) => (
        <EquipmentCard
          eager={i < (options.home ? 4 : 3)}
          key={listing.id}
          listing={listing}
          rows={options.rows}
        />
      ))}
    </div>
  );
}
