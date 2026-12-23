import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import { buildOrderView, demoOrder, type ScenarioId } from "@/entities/order";
import OrderSummary from "./OrderSummary.vue";

const renderSummary = (scenario: ScenarioId) =>
  render(OrderSummary, { props: { view: buildOrderView(demoOrder, scenario) } });

describe("OrderSummary", () => {
  it("показывает итог по оцененным позициям и предупреждает, что он не финальный", () => {
    renderSummary("matching");

    expect(screen.getByText(/131\s786/)).toBeVisible();
    expect(screen.getByText(/Итог может измениться/i)).toBeVisible();
    expect(screen.getByText("Предварительный")).toBeVisible();
  });

  it("дает рабочую ссылку на PDF-счет", () => {
    renderSummary("matching");

    const download = screen.getByRole("link", { name: /Скачать счёт PDF/i });

    expect(download).toHaveAttribute("href", expect.stringContaining("invoice-demo.pdf"));
    expect(download).toHaveAttribute("download", "invoice-DEMO-853933.pdf");
  });

  it("закрывает итог, когда все позиции обработаны", () => {
    renderSummary("offer-ready");

    expect(screen.getByText("Окончательный")).toBeVisible();
    expect(screen.queryByText(/Итог может измениться/i)).toBeNull();
  });

  it("объясняет отсутствие счета на раннем этапе", () => {
    renderSummary("received");

    expect(screen.getByText(/Счёт ещё не выставлен/i)).toBeVisible();
    expect(screen.queryByRole("link", { name: /Скачать счёт PDF/i })).toBeNull();
  });

  it("на раннем этапе не показывает предварительный итог и строку счета", () => {
    renderSummary("received");

    expect(screen.getByText("Ожидает подбора")).toBeVisible();
    expect(screen.queryByText("Предварительный")).toBeNull();
    expect(screen.queryByText("В счёте")).toBeNull();
    expect(screen.getByText("—")).toBeVisible();
  });

  it("в отмененной заявке не показывает неактуальный итог", () => {
    renderSummary("cancelled");

    expect(screen.queryByText(/131\s786/)).toBeNull();
    expect(screen.getByText("Заявка отменена")).toBeVisible();
    expect(screen.getByText(/Суммы неактуальны/)).toBeVisible();
    expect(screen.getByText(/аннулирован/)).toBeVisible();
  });

  it("не пишет про счет, которого еще нет", () => {
    renderSummary("received");

    expect(screen.queryByText(/в счёт вошли не все позиции/i)).toBeNull();
  });
});
