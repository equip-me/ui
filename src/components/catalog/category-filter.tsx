"use client";

import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import type { ListingCategoryRead } from "@/types/listing";

interface CategoryFilterProps {
  categories: ListingCategoryRead[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

export function CategoryFilter({ categories, selected, onChange }: CategoryFilterProps) {
  const t = useTranslations();
  if (categories.length === 0) return null;

  const hasSelection = selected.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {categories.map((cat) => {
        const isActive = selected.includes(cat.id);
        return (
          <button
            key={cat.id}
            aria-pressed={isActive}
            type="button"
            onClick={() => {
              const next = isActive ? selected.filter((id) => id !== cat.id) : [...selected, cat.id];
              onChange(next);
            }}
            className={`rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors ${
              isActive
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-input bg-transparent text-foreground hover:bg-muted"
            }`}
          >
            {cat.name}
          </button>
        );
      })}
      {hasSelection && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" /> {t("market.reset")}
        </button>
      )}
    </div>
  );
}
