import { describe, expect, it } from "vitest";

import { formatKopecks, formatQuantity } from "./money";

/** Intl ставит неразрывный пробел: в проверках сравниваем обычным. */
const flat = (value: string): string => value.replace(/\u00A0/g, " ");

describe("formatKopecks", () => {
  it("округляет итог без копеек", () => {
    expect(flat(formatKopecks(13_178_600))).toBe("131 786 ₽");
  });

  it("показывает копейки там, где нужна точность", () => {
    expect(flat(formatKopecks(203_800, { exact: true }))).toBe("2 038,00 ₽");
    expect(flat(formatKopecks(13_178_600, { exact: true }))).toBe("131 786,00 ₽");
  });

  it("не теряет копейки при округлении", () => {
    expect(flat(formatKopecks(100_050, { exact: true }))).toBe("1 000,50 ₽");
    expect(flat(formatKopecks(0))).toBe("0 ₽");
  });
});

describe("formatQuantity", () => {
  it("добавляет единицу измерения", () => {
    expect(formatQuantity(8, "шт.")).toBe("8 шт.");
    expect(formatQuantity(32, "шт.")).toBe("32 шт.");
  });
});
