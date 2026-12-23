import { describe, expect, it } from "vitest";

import { isScenarioId, SCENARIO_ORDER, SCENARIOS } from "./scenario";

const PROTOTYPE_KEYS = ["toString", "constructor", "hasOwnProperty", "valueOf"];

describe("isScenarioId", () => {
  it("принимает все состояния прототипа", () => {
    for (const id of SCENARIO_ORDER) {
      expect(isScenarioId(id)).toBe(true);
    }
  });

  it("не пропускает ключи прототипа объекта", () => {
    for (const value of PROTOTYPE_KEYS) {
      expect(isScenarioId(value)).toBe(false);
    }
  });

  it("отклоняет null и неизвестные значения", () => {
    expect(isScenarioId(null)).toBe(false);
    expect(isScenarioId("")).toBe(false);
    expect(isScenarioId("Matching")).toBe(false);
  });

  it("описывает сценарий под каждым идентификатором", () => {
    for (const id of SCENARIO_ORDER) {
      expect(SCENARIOS[id].id).toBe(id);
    }
  });
});
