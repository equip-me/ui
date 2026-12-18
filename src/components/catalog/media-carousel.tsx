"use client";

import Image from "next/image";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MediaPhotoRead, MediaVideoRead } from "@/types/listing";

interface MediaItem {
  type: "photo" | "video";
  url: string;
  thumbnailUrl: string;
}

interface MediaCarouselProps {
  photos: MediaPhotoRead[];
  videos: MediaVideoRead[];
}

export function MediaCarousel({ photos, videos }: MediaCarouselProps) {
  const t = useTranslations();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const sortedPhotos = [...photos]
    .filter((p) => p.large_url !== null || p.medium_url !== null || p.small_url !== null)
    .sort((a, b) => a.position - b.position);

  const mediaItems: MediaItem[] = [
    ...sortedPhotos.map((p) => ({
      type: "photo" as const,
      url: p.large_url ?? p.medium_url ?? p.small_url ?? "",
      thumbnailUrl: p.small_url ?? p.medium_url ?? p.large_url ?? "",
    })),
    ...videos
      .filter((v) => v.full_url !== null)
      .map((v) => ({
        type: "video" as const,
        url: v.full_url ?? "",
        thumbnailUrl: v.preview_url ?? v.full_url ?? "",
      })),
  ];

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (mediaItems.length === 0) {
    return (
      <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
        {t("common.noMedia")}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Main carousel */}
      <div className="relative overflow-hidden rounded-xl bg-muted" ref={emblaRef}>
        <div className="flex">
          {mediaItems.map((item, i) => (
            <div key={i} className="relative min-w-0 flex-[0_0_100%]">
              {item.type === "photo" ? (
                <Image
                  width={1120}
                  height={700}
                  unoptimized
                  loading={i === 0 ? "eager" : "lazy"}
                  src={item.url}
                  alt={t("listing.media", { number: i + 1 })}
                  className="aspect-[16/10] w-full object-contain"
                />
              ) : (
                <video src={item.url} controls className="aspect-[16/10] w-full object-contain" />
              )}
            </div>
          ))}
        </div>

        {mediaItems.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={scrollPrev}
              className="absolute left-3 size-10 rounded-full top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
              aria-label={t("listing.previous")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {/* Next button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={scrollNext}
              className="absolute right-3 size-10 rounded-full top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
              aria-label={t("listing.next")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {mediaItems.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {mediaItems.map((item, i) => (
            <button
              key={i}
              onClick={() => scrollTo(i)}
              className={cn(
                "relative h-14 w-20 shrink-0 overflow-hidden rounded-lg sm:h-16 sm:w-24",
                i === selectedIndex ? "border-2 border-primary" : "border-2 border-transparent",
              )}
              aria-current={selectedIndex === i}
              aria-label={t("listing.media", { number: i + 1 })}
            >
              {item.type === "photo" ? (
                <Image
                  width={88}
                  height={64}
                  unoptimized
                  src={item.thumbnailUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-muted">
                  <video src={item.thumbnailUrl} className="h-full w-full object-cover" muted />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
