"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Search, X } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import type { CatalogFilters as Filters } from "@/lib/validators/listing";
import type { ListingCategoryRead } from "@/types/listing";
import { services } from "./catalog-params";

interface CatalogFiltersProps {
  filters: Filters;
  categories: ListingCategoryRead[];
  onChange: (filters: Partial<Filters>) => void;
  categoriesError: boolean;
  retry: () => void;
}

const field =
  "w-full min-w-0 rounded-lg border border-input px-3 py-2.5 text-base placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary md:text-sm";
const option = "flex cursor-pointer items-center gap-2.5 py-2 text-sm hover:text-primary";
const title = "mb-3 text-[15px] font-semibold";

export function CatalogFilters({
  filters,
  categories,
  onChange,
  categoriesError,
  retry,
}: CatalogFiltersProps) {
  const t = useTranslations();
  const [term, setTerm] = useState("");
  const [expanded, setExpanded] = useState(false);
  const selected = filters.category_ids ?? [];
  const match = term.trim().toLowerCase();
  const visible = categories.filter((category, index) =>
    match
      ? category.name.toLowerCase().includes(match)
      : expanded || index < 5 || selected.includes(category.id),
  );

  return (
    <div className="divide-y">
      <fieldset className="min-w-0 pb-5">
        <legend className={title}>{t("catalog.categories")}</legend>
        {categoriesError ? (
          <div className="text-sm" role="alert">
            {t("market.categoriesFailed")}{" "}
            <button onClick={retry} className="text-primary">
              {t("common.retry")}
            </button>
          </div>
        ) : (
          <>
            <div className="relative mb-2">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                className={`${field} pl-9`}
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder={t("market.categories")}
                aria-label={t("market.categories")}
              />
            </div>
            <div className="max-h-80 overflow-y-auto">
              {visible.map(({ id, name }) => (
                <label key={id} className={option}>
                  <Checkbox
                    checked={selected.includes(id)}
                    onCheckedChange={(checked) => {
                      const next = checked ? [...selected, id] : selected.filter((item) => item !== id);
                      onChange({ category_ids: next.length ? next : undefined });
                    }}
                  />
                  <span className="wrap-anywhere">{name}</span>
                </label>
              ))}
              {!visible.length && match && (
                <p className="text-sm text-muted-foreground">{t("market.none")}</p>
              )}
            </div>
            {!match && categories.length > 5 && (
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
                className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary"
              >
                {expanded ? t("market.less") : t("market.allCategories", { count: categories.length })}
                <ChevronDown size={16} className={expanded ? "rotate-180" : ""} />
              </button>
            )}
          </>
        )}
      </fieldset>
      <div className="py-5">
        <h3 className={title}>{t("market.price")}</h3>
        <div className="flex items-center gap-3">
          {(["price_min", "price_max"] as const).map((key) => {
            const label = t(key === "price_min" ? "catalog.priceMin" : "catalog.priceMax");
            return (
              <input
                key={key}
                type="number"
                inputMode="numeric"
                min={0}
                step="any"
                placeholder={label}
                aria-label={`${t("market.price")} ${label}`}
                value={filters[key] ?? ""}
                className={field}
                onChange={(e) =>
                  onChange({ [key]: e.target.value ? Math.max(0, e.target.valueAsNumber) : undefined })
                }
              />
            );
          })}
        </div>
      </div>
      <div className="pt-5">
        <h3 className="mb-1 text-[15px] font-semibold">{t("catalog.services")}</h3>
        {services.map(([key, message]) => (
          <label key={key} className={option}>
            <Checkbox
              checked={!!filters[key]}
              onCheckedChange={(checked) => onChange({ [key]: checked || undefined })}
            />
            {t(message)}
          </label>
        ))}
      </div>
    </div>
  );
}

export function ActiveFilters({
  filters,
  categories,
  onChange,
}: Pick<CatalogFiltersProps, "filters" | "categories" | "onChange">) {
  const t = useTranslations();
  const ids = filters.category_ids ?? [];
  const tags: { label: string; remove: Partial<Filters> }[] = [];
  for (const category of categories) {
    if (ids.includes(category.id)) {
      tags.push({ label: category.name, remove: { category_ids: ids.filter((id) => id !== category.id) } });
    }
  }
  for (const key of ["price_min", "price_max"] as const) {
    if (filters[key] !== undefined) {
      const label = t(key === "price_min" ? "catalog.priceMin" : "catalog.priceMax");
      tags.push({ label: `${label} ${filters[key]} ₽`, remove: { [key]: undefined } });
    }
  }
  for (const [key, label] of services) {
    if (filters[key]) tags.push({ label: t(label), remove: { [key]: undefined } });
  }
  if (!tags.length) return null;
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {tags.map(({ label, remove }) => (
        <button
          key={label}
          onClick={() => onChange(remove)}
          aria-label={`${t("market.clear")} ${label}`}
          className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-left text-[13px] font-medium text-primary hover:bg-primary/15"
        >
          {label} <X size={15} className="shrink-0" />
        </button>
      ))}
    </div>
  );
}
