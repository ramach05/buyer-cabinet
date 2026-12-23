import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import { buildOrderView, demoOrder, type ScenarioId } from "@/entities/order";
import OrderOverview from "./OrderOverview.vue";

const renderOverview = (scenario: ScenarioId) =>
  render(OrderOverview, { props: { view: buildOrderView(demoOrder, scenario) } });

describe("OrderOverview", () => {
  it("считает прогресс по обработанным позициям", () => {
    renderOverview("offer-ready");

    const progress = screen.getByRole("progressbar");

    expect(progress).toHaveAttribute("aria-valuenow", "10");
    expect(progress).toHaveAttribute("aria-valuemax", "10");
    expect(screen.getByText("9 из 10 подобрано, 1 исключена")).toBeVisible();
  });

  it("не показывает прогресс по отмененной заявке", () => {
    renderOverview("cancelled");

    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.getByText(/Обработка остановлена/)).toBeVisible();
  });

  it("на раннем этапе показывает нулевой прогресс", () => {
    renderOverview("received");

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it("называет ветку уточнения своим статусом", () => {
    renderOverview("clarification");

    expect(screen.getByText("Нужно уточнение")).toBeVisible();
    expect(screen.getByText("Нужно ваше действие")).toBeVisible();
  });
});
