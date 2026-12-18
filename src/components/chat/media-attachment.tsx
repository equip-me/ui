"use client";

import Image from "next/image";
import { Play, Download } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ChatMedia } from "@/types/chat";

interface MediaAttachmentProps {
  media: ChatMedia;
}

export function MediaAttachment({ media }: MediaAttachmentProps) {
  if (media.kind !== "document") {
    const isPhoto = media.kind === "photo";
    return (
      <Dialog>
        <DialogTrigger
          render={
            <button
              type="button"
              aria-label={media.original_filename}
              className="grid place-items-center overflow-hidden rounded-lg bg-slate-900"
            />
          }
        >
          {isPhoto ? (
            <Image
              unoptimized
              width={256}
              height={192}
              src={media.urls.thumbnail ?? media.urls.large}
              alt={media.original_filename}
              className="h-auto max-h-48 max-w-full object-cover"
            />
          ) : (
            <Play className="m-12 size-8 text-white" />
          )}
        </DialogTrigger>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
          <DialogTitle className="truncate py-4 pr-24 pl-5 text-sm">{media.original_filename}</DialogTitle>
          {isPhoto ? (
            <Image
              unoptimized
              width={1024}
              height={768}
              src={media.urls.large}
              alt={media.original_filename}
              className="max-h-[75dvh] h-auto w-full object-contain bg-muted"
            />
          ) : (
            <video src={media.urls.large} controls className="max-h-[75dvh] w-full" />
          )}
          <a
            href={media.urls.large}
            download={media.original_filename}
            aria-label={media.original_filename}
            className="absolute top-2 right-12 grid size-8 place-items-center rounded-lg hover:bg-muted"
          >
            <Download className="size-4" />
          </a>
        </DialogContent>
      </Dialog>
    );
  }

  // Document — direct download (same-origin)
  return (
    <a
      href={media.urls.large}
      download={media.original_filename}
      className="flex items-center gap-2 rounded-lg border bg-background/50 px-3 py-2 text-sm hover:bg-muted/50 transition-colors cursor-pointer"
    >
      <Download className="size-4 text-muted-foreground shrink-0" />
      <span className="truncate">{media.original_filename}</span>
    </a>
  );
}
