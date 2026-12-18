"use client";

import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import type { OrderStatus } from "@/types/order";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "offered",
  "accepted",
  "confirmed",
  "active",
  "finished",
  "canceled_by_user",
  "canceled_by_organization",
  "expired",
];

interface OrderFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  status: OrderStatus | "";
  onStatusChange: (value: OrderStatus | "") => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  translationPrefix: "orders" | "orgOrders";
}

export function OrderFilters({
  searchValue,
  onSearchChange,
  status,
  onStatusChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  translationPrefix,
}: OrderFiltersProps) {
  const t = useTranslations();

  return (
    <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[minmax(14rem,1fr)_14rem_10rem_10rem]">
      <div className="relative col-span-2 sm:col-span-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <Input
          className="pl-10"
          aria-label={t(`${translationPrefix}.search.placeholder`)}
          placeholder={t(`${translationPrefix}.search.placeholder`)}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <Select value={status || null} onValueChange={(v) => onStatusChange((v ?? "") as OrderStatus | "")}>
        <SelectTrigger
          aria-label={t(`${translationPrefix}.filter.allStatuses`)}
          className="col-span-2 w-full min-w-0 sm:col-span-1"
        >
          <SelectValue placeholder={t(`${translationPrefix}.filter.allStatuses`)}>
            {status ? t(`orders.status.${status}`) : t(`${translationPrefix}.filter.allStatuses`)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">{t(`${translationPrefix}.filter.allStatuses`)}</SelectItem>
          {ORDER_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {t(`orders.status.${s}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <label className="min-w-0 space-y-1.5 text-[13px] font-medium text-muted-foreground">
        <span className="block">{t("workspace.from")}</span>
        <Input
          type="date"
          className="w-full font-normal text-foreground"
          placeholder={t(`${translationPrefix}.filter.dateFrom`)}
          value={dateFrom}
          onChange={(e) => onDateFromChange(e.target.value)}
        />
      </label>
      <label className="min-w-0 space-y-1.5 text-[13px] font-medium text-muted-foreground">
        <span className="block">{t("workspace.to")}</span>
        <Input
          type="date"
          className="w-full font-normal text-foreground"
          placeholder={t(`${translationPrefix}.filter.dateTo`)}
          value={dateTo}
          onChange={(e) => onDateToChange(e.target.value)}
        />
      </label>
    </div>
  );
}
