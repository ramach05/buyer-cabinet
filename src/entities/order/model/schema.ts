import { z } from "zod";

const kopecks = z.number().int().min(0);

const orderLineSchema = z.object({
  id: z.number().int().positive(),
  clientName: z.string().min(1),
  supplierName: z.string().min(1).nullable(),
  supplierSku: z.string().min(1).nullable(),
  quantity: z.number().int().positive(),
  unit: z.string().min(1),
  unitPriceKopecks: kopecks.nullable(),
  lineTotalKopecks: kopecks.nullable(),
  shippingEta: z.string().min(1).nullable(),
  status: z.enum(["matched", "pending"]),
});

/**
 * Проверяет демо-данные на границе: ловит расхождения в суммах и количестве
 * позиций до того, как они попадут в интерфейс.
 */
export const orderSchema = z
  .object({
    number: z.string().min(1),
    paymentStatus: z.enum(["not-issued", "unpaid", "paid", "refunded", "invoice-cancelled"]),
    processedCount: z.number().int().min(0),
    totalCount: z.number().int().positive(),
    currency: z.literal("RUB"),
    totalKopecks: kopecks,
    payer: z.object({
      name: z.string().min(1),
      inn: z.string().min(1),
      kpp: z.string().min(1),
      address: z.string().min(1),
      email: z.string().min(1),
      isFictional: z.boolean(),
      note: z.string().min(1),
    }),
    invoice: z.object({
      number: z.string().min(1),
      filename: z.string().min(1),
      isTraining: z.boolean(),
      note: z.string().min(1),
    }),
    items: z.array(orderLineSchema).min(1),
    processingNote: z.string().min(1),
  })
  .superRefine((order, ctx) => {
    const ids = new Set(order.items.map((line) => line.id));
    if (ids.size !== order.items.length) {
      ctx.addIssue({ code: "custom", message: "Идентификаторы позиций повторяются" });
    }

    if (order.items.length !== order.totalCount) {
      ctx.addIssue({
        code: "custom",
        message: `Позиций ${order.items.length}, в заявке указано ${order.totalCount}`,
      });
    }

    for (const line of order.items) {
      const priced = line.status === "matched";
      if (priced && (line.unitPriceKopecks === null || line.lineTotalKopecks === null)) {
        ctx.addIssue({ code: "custom", message: `Позиция ${line.id} подобрана без цены` });
        continue;
      }
      if (!priced && (line.unitPriceKopecks !== null || line.lineTotalKopecks !== null)) {
        ctx.addIssue({ code: "custom", message: `Позиция ${line.id} без подбора содержит цену` });
        continue;
      }
      if (priced && line.unitPriceKopecks !== null && line.lineTotalKopecks !== null) {
        const expected = line.unitPriceKopecks * line.quantity;
        if (expected !== line.lineTotalKopecks) {
          ctx.addIssue({
            code: "custom",
            message: `Позиция ${line.id}: сумма ${line.lineTotalKopecks} вместо ${expected}`,
          });
        }
      }
    }

    const matchedCount = order.items.filter((line) => line.status === "matched").length;
    if (matchedCount !== order.processedCount) {
      ctx.addIssue({
        code: "custom",
        message: `Подобрано ${matchedCount} позиций, в заявке указано ${order.processedCount}`,
      });
    }

    const total = order.items.reduce((sum, line) => sum + (line.lineTotalKopecks ?? 0), 0);
    if (total !== order.totalKopecks) {
      ctx.addIssue({
        code: "custom",
        message: `Итог ${order.totalKopecks} не совпадает с суммой позиций ${total}`,
      });
    }
  });
