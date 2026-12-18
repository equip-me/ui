"use client";

import { isBefore, isWithinInterval, parseISO, startOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";

import { Calendar } from "@/components/ui/calendar";
import { useLocale } from "next-intl";
import { ru, enUS } from "react-day-picker/locale";
import type { ReservationRead } from "@/types/listing";

interface ReservationCalendarProps {
  reservations: ReservationRead[];
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
}

export function ReservationCalendar({ reservations, selected, onSelect }: ReservationCalendarProps) {
  const locale = useLocale();
  const today = startOfDay(new Date());

  function isReservedDate(date: Date): boolean {
    return reservations.some((r) => {
      const start = parseISO(r.start_date);
      const end = parseISO(r.end_date);
      return isWithinInterval(date, { start, end });
    });
  }

  function isDisabled(date: Date): boolean {
    return isBefore(date, today) || isReservedDate(date);
  }

  return (
    <Calendar
      locale={locale === "ru" ? ru : enUS}
      className="mx-auto w-full max-w-[350px] p-0 [--cell-size:2rem] [&_td]:aspect-auto [&_button[data-day]]:h-9 [&_button[data-day]]:aspect-auto [&_button[data-day]]:min-w-0 [&_button[data-day]]:text-sm"
      mode="range"
      selected={selected}
      onSelect={onSelect}
      disabled={isDisabled}
      modifiers={{ reserved: isReservedDate }}
      modifiersClassNames={{
        reserved: "bg-muted text-muted-foreground line-through",
      }}
    />
  );
}
