import { render, screen, within } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import { buildOrderView, demoOrder } from "@/entities/order";
import PaymentCard from "./PaymentCard.vue";

describe("PaymentCard", () => {
  it("в оплаченной заявке не называет сумму долгом", () => {
    render(PaymentCard, { props: { view: buildOrderView(demoOrder, "shipped") } });

    const region = screen.getByRole("region", { name: "Оплата" });

    expect(within(region).getByText("Оплачено", { selector: "dt" })).toBeVisible();
    expect(within(region).queryByText("К оплате")).toBeNull();
    expect(within(region).getByText(/131\s786/)).toBeVisible();
  });

  it("в неоплаченной заявке показывает сумму к оплате", () => {
    render(PaymentCard, { props: { view: buildOrderView(demoOrder, "matching") } });

    expect(screen.getByText("К оплате")).toBeVisible();
    expect(screen.getByText(/131\s786/)).toBeVisible();
  });

  it("показывает оплату при незавершенном подборе", () => {
    render(PaymentCard, { props: { view: buildOrderView(demoOrder, "matching-paid") } });

    const region = screen.getByRole("region", { name: "Оплата" });

    expect(within(region).getByText("Оплачено", { selector: "dt" })).toBeVisible();
    expect(within(region).getByText("DEMO-853933")).toBeVisible();
    expect(within(region).getByText(/131\s786/)).toBeVisible();
  });

  it("в отмененной заявке показывает номер аннулированного счета", () => {
    render(PaymentCard, { props: { view: buildOrderView(demoOrder, "cancelled") } });

    const region = screen.getByRole("region", { name: "Оплата" });

    expect(within(region).getByText("DEMO-853933")).toBeVisible();
    expect(within(region).getByText("Счёт аннулирован")).toBeVisible();
    expect(within(region).queryByText(/131\s786/)).toBeNull();
    expect(within(region).queryByText("К оплате")).toBeNull();
  });

  it("без выставленного счета не показывает сумму к оплате", () => {
    render(PaymentCard, { props: { view: buildOrderView(demoOrder, "received") } });

    const region = screen.getByRole("region", { name: "Оплата" });

    expect(within(region).getByText("Счёт не выставлен")).toBeVisible();
    expect(within(region).queryByText("К оплате")).toBeNull();
  });
});
