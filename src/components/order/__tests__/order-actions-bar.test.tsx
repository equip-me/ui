import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/lib/i18n/messages/ru.json";
import type { OrderRead } from "@/types/order";
import { OrderActionsBar } from "../order-actions-bar";

const order: OrderRead = {
  id: "order",
  listing_id: "listing",
  organization_id: "org",
  requester_id: "renter",
  status: "offered",
  estimated_cost: "5000",
  offered_cost: "4500",
  requested_start_date: "2027-01-10",
  requested_end_date: "2027-01-12",
  offered_start_date: "2027-01-11",
  offered_end_date: "2027-01-13",
  created_at: "2026-12-10",
  updated_at: "2026-12-12",
};

function show(side: "renter" | "org", status = order.status) {
  const handlers = { onCancel: vi.fn(), onAccept: vi.fn(), onOffer: vi.fn(), onApprove: vi.fn() };
  render(
    <NextIntlClientProvider locale="ru" timeZone="UTC" messages={messages}>
      <OrderActionsBar side={side} order={{ ...order, status }} {...handlers} />
    </NextIntlClientProvider>,
  );
  return { ...handlers, user: userEvent.setup() };
}

describe("Order actions", () => {
  it("lets the renter accept an offer without exposing organization controls", async () => {
    const { user, onAccept } = show("renter");
    expect(screen.queryByText(messages.orgOrders.actions.reOffer)).toBeNull();
    await user.click(screen.getByText(messages.orders.actions.accept));
    expect(onAccept).toHaveBeenCalledOnce();
  });
  it("keeps the previously offered dates when the organization revises the price", async () => {
    const { user, onOffer } = show("org");
    expect(screen.queryByText(messages.orders.actions.accept)).toBeNull();
    await user.click(screen.getByText(messages.orgOrders.actions.reOffer));
    const cost = screen.getByRole("spinbutton");
    expect(cost).toHaveValue(4500);
    await user.clear(cost);
    await user.type(cost, "4200");
    await user.click(screen.getByText(messages.orgOrders.offerForm.submit));
    expect(onOffer).toHaveBeenCalledWith({
      offered_cost: "4200",
      offered_start_date: order.offered_start_date,
      offered_end_date: order.offered_end_date,
    });
  });
  it.each(["renter", "org"] as const)("requires confirmation to cancel on the %s side", async (side) => {
    const { user, onCancel } = show(side);
    await user.click(screen.getByText(messages.orders.actions.cancel));
    const dialog = await screen.findByRole("alertdialog");
    expect(onCancel).not.toHaveBeenCalled();
    await user.click(within(dialog).getByText(messages.common.confirm));
    expect(onCancel).toHaveBeenCalledOnce();
  });
  it.each(["renter", "org"] as const)("hides actions on completed orders for %s", (side) => {
    show(side, "finished");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
