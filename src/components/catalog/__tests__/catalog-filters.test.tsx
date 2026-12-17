import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/lib/i18n/messages/ru.json";
import { ActiveFilters, CatalogFilters } from "../catalog-filters";

const categories = Array.from({ length: 7 }, (_, i) => ({
  id: String(i),
  name: "Станок " + i,
  created_at: "",
  verified: true,
  listing_count: 3,
}));

describe("catalog filters", () => {
  it("finds categories outside the short list and preserves previous selections", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <NextIntlClientProvider locale="ru" messages={messages}>
        <CatalogFilters
          filters={{ category_ids: ["0"] }}
          categories={categories}
          categoriesError={false}
          retry={vi.fn()}
          onChange={onChange}
        />
      </NextIntlClientProvider>,
    );
    expect(screen.queryByText("Станок 6")).toBeNull();
    await user.type(screen.getByRole("searchbox"), "станок 6");
    await user.click(screen.getByText("Станок 6"));
    expect(onChange).toHaveBeenCalledWith({ category_ids: ["0", "6"] });
  });

  it("removes one condition at a time from the summary", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <NextIntlClientProvider locale="ru" messages={messages}>
        <ActiveFilters
          filters={{ category_ids: ["0", "6"], delivery: true, price_max: 100 }}
          categories={categories}
          onChange={onChange}
        />
      </NextIntlClientProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Станок 6/ }));
    expect(onChange).toHaveBeenLastCalledWith({ category_ids: ["0"] });
    await user.click(screen.getByRole("button", { name: /Доставка/ }));
    expect(onChange).toHaveBeenLastCalledWith({ delivery: undefined });
    await user.click(screen.getByRole("button", { name: /100/ }));
    expect(onChange).toHaveBeenLastCalledWith({ price_max: undefined });
  });
});
