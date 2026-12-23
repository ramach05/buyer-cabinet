import { orderSchema } from "../model/schema";
import type { Order } from "../model/types";
import rawOrder from "./demo-order.json";

/**
 * Демонстрационная заявка. Схема проверяет суммы и количество позиций при
 * импорте: расхождение валит тесты, а не интерфейс.
 */
export const demoOrder: Order = orderSchema.parse(rawOrder);
