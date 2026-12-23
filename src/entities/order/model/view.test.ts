import { describe, expect, it } from "vitest";

import { demoOrder } from "../api/order";
import { orderSchema } from "./schema";
import { buildOrderView } from "./view";

describe("демо-заявка", () => {
  it("проходит схему и сходится в суммах", () => {
    expect(() => orderSchema.parse(demoOrder)).not.toThrow();
    expect(demoOrder.items).toHaveLength(10);
    expect(demoOrder.totalKopecks).toBe(13_178_600);
    expect(demoOrder.processedCount).toBe(9);
  });

  it("ловит расхождение суммы по строке", () => {
    const broken = structuredClone(demoOrder);
    const first = broken.items[0];

    if (first?.lineTotalKopecks == null) {
      throw new Error("В демо-данных нет цены у первой позиции");
    }
    first.lineTotalKopecks += 100;

    expect(() => orderSchema.parse(broken)).toThrow(/сумма/i);
  });

  it("ловит позицию без подбора, но с ценой", () => {
    const broken = structuredClone(demoOrder);
    const pendingLine = broken.items.find((line) => line.status === "pending");

    if (pendingLine === undefined) {
      throw new Error("В демо-данных нет необработанной позиции");
    }
    pendingLine.unitPriceKopecks = 100;

    expect(() => orderSchema.parse(broken)).toThrow(/без подбора/i);
  });
});

describe("buildOrderView", () => {
  it("в дефолтном состоянии показывает 9 подобранных позиций и предварительный итог", () => {
    const view = buildOrderView(demoOrder, "matching");

    expect(view.counts).toEqual({ total: 10, matched: 9, pending: 1, excluded: 0 });
    expect(view.pricedTotalKopecks).toBe(13_178_600);
    expect(view.isTotalFinal).toBe(false);
    expect(view.invoice.href).toContain("invoice-demo.pdf");
    expect(view.invoice.state).toBe("available");
  });

  it("на раннем этапе не показывает цены и не считает итог", () => {
    const view = buildOrderView(demoOrder, "received");

    expect(view.counts.pending).toBe(10);
    expect(view.pricedTotalKopecks).toBe(0);
    expect(view.invoice.state).toBe("absent");
    expect(view.invoice.href).toBeNull();
  });

  it("в готовом предложении исключает десятую позицию и закрывает итог", () => {
    const view = buildOrderView(demoOrder, "offer-ready");

    expect(view.counts).toEqual({ total: 10, matched: 9, pending: 0, excluded: 1 });
    expect(view.pricedTotalKopecks).toBe(13_178_600);
    expect(view.isTotalFinal).toBe(true);
    expect(view.scenario.buyerAction?.kind).toBe("confirm-offer");
  });

  it("после оплаты меняет только ось оплаты", () => {
    const shipped = buildOrderView(demoOrder, "shipped");

    expect(shipped.scenario.payment).toBe("paid");
    expect(shipped.stage.title).toBe("Отгружена");
    expect(shipped.pricedTotalKopecks).toBe(13_178_600);
  });

  it("оплата не меняет этап обработки", () => {
    const paid = buildOrderView(demoOrder, "matching-paid");

    expect(paid.scenario.payment).toBe("paid");
    expect(paid.stage.title).toBe("Подбираем товары");
    expect(paid.pricedTotalKopecks).toBe(13_178_600);
    expect(paid.isTotalFinal).toBe(false);
  });

  it("в отмененной заявке счет недоступен", () => {
    const cancelled = buildOrderView(demoOrder, "cancelled");

    expect(cancelled.invoice.state).toBe("cancelled");
    expect(cancelled.invoice.href).toBeNull();
    expect(cancelled.scenario.payment).toBe("invoice-cancelled");
  });
});
