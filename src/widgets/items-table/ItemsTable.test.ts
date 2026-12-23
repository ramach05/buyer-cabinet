import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import { buildOrderView, demoOrder } from "@/entities/order";
import ItemsTable from "./ItemsTable.vue";

describe("ItemsTable", () => {
  it("показывает заказ покупателя и предложение поставщика в одной строке", () => {
    render(ItemsTable, { props: { view: buildOrderView(demoOrder, "matching") } });

    expect(screen.getByText("Труба НПВХ для наружной канализации SN4 Ду110, 3 м")).toBeVisible();
    expect(screen.getByText("Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм")).toBeVisible();
    expect(screen.getByText("DEMO-001")).toBeVisible();
    expect(screen.getAllByText("2-3 рабочих дня после оплаты")).toHaveLength(7);
    expect(screen.getAllByText("5-7 рабочих дней после оплаты")).toHaveLength(2);
  });

  it("показывает все десять позиций", () => {
    render(ItemsTable, { props: { view: buildOrderView(demoOrder, "matching") } });

    expect(screen.getAllByRole("row")).toHaveLength(11);
  });

  it("не выдает необработанную позицию за бесплатную", () => {
    render(ItemsTable, { props: { view: buildOrderView(demoOrder, "matching") } });

    expect(screen.getByText("Тройник DN160/110 45°")).toBeVisible();
    expect(screen.getByText(/не включена в счёт/i)).toBeVisible();
    expect(screen.queryByText("0 ₽")).toBeNull();
    expect(screen.queryByText("0,00 ₽")).toBeNull();
  });

  it("помечает исключенную позицию отдельным статусом", () => {
    render(ItemsTable, { props: { view: buildOrderView(demoOrder, "offer-ready") } });

    expect(screen.getByText(/Исключена из предложения/i)).toBeVisible();
  });

  it("до подбора не показывает цены, суммы и срок отгрузки", () => {
    render(ItemsTable, { props: { view: buildOrderView(demoOrder, "received") } });

    expect(screen.getAllByText("Ожидает подбора")).toHaveLength(10);
    expect(screen.queryByText(/2 038,00/)).toBeNull();
    expect(screen.queryByText(/16 304,00/)).toBeNull();
    expect(screen.queryByText(/2-3 рабочих дня после оплаты/)).toBeNull();
  });

  it("объясняет позицию без предложения так же, как карточка действия", () => {
    render(ItemsTable, { props: { view: buildOrderView(demoOrder, "clarification") } });

    expect(screen.getByText("Нужно уточнение")).toBeVisible();
    expect(screen.getByText(/не нашлось/i)).toBeVisible();
    expect(screen.queryByText(/Менеджер ищет подходящий товар/)).toBeNull();
  });

  it("не обещает подбор в отмененной заявке", () => {
    render(ItemsTable, { props: { view: buildOrderView(demoOrder, "cancelled") } });

    expect(screen.queryByText(/Менеджер ищет подходящий товар/)).toBeNull();
    expect(screen.queryByText("Ожидает подбора")).toBeNull();
    expect(screen.queryByText("Срок после подбора")).toBeNull();
    expect(screen.getByText("Без предложения")).toBeVisible();
    expect(screen.getByText("Срок не определён")).toBeVisible();
    expect(screen.getByText(/заявка отменена/i)).toBeVisible();
  });
});
