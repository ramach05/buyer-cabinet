import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import App from "@/app/App.vue";
import { setScenario } from "@/entities/order";

describe("OrderPage", () => {
  it("открывается в состоянии подбора из демо-данных", () => {
    render(App);

    expect(screen.getByRole("heading", { level: 1, name: "№853933" })).toBeVisible();
    expect(screen.getByText("Менеджер подбирает товары у поставщиков")).toBeVisible();
    expect(
      within(screen.getByRole("region", { name: "Итог по заявке" })).getByText(/131\s786/),
    ).toBeVisible();
    expect(screen.getByText(/Прототип кабинета покупателя/)).toBeVisible();
    expect(screen.getByLabelText(/Демо-состояние/i)).toHaveValue("matching");
  });

  it("переключает демо-состояние через адрес страницы", async () => {
    const user = userEvent.setup();
    render(App);

    await user.selectOptions(screen.getByLabelText(/Демо-состояние/i), "offer-ready");

    expect(window.location.search).toBe("?status=offer-ready");
    expect(screen.getByText("Предложение готово — проверьте состав и сумму")).toBeVisible();
    expect(screen.getByRole("button", { name: "Подтвердить заявку" })).toBeVisible();
    expect(screen.getByText("Окончательный")).toBeVisible();
  });

  it("подтверждает заявку и показывает подтверждение действия", async () => {
    const user = userEvent.setup();
    setScenario("offer-ready");
    render(App);

    await user.click(screen.getByRole("button", { name: "Подтвердить заявку" }));

    expect(window.location.search).toBe("?status=confirmed");
    expect(await screen.findByText(/Заявка передана в отгрузку/)).toBeVisible();
    expect(await screen.findByText(/В прототипе это переключает демо-состояние/)).toBeVisible();
  });

  it("держит оплату отдельно от статуса обработки", () => {
    render(App);

    expect(screen.getByText("Ожидает оплаты")).toBeVisible();
    expect(screen.getByText(/Оплата не меняет статус обработки/i)).toBeVisible();
  });
});
