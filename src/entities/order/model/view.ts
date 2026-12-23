import { withBasePath } from "@/shared/lib/path";

import {
  getScenario,
  type InvoiceState,
  type Scenario,
  type ScenarioId,
  STAGE_CONTENT,
  type StageContent,
} from "./scenario";
import type { Order, OrderLine } from "./types";

/** Как строка показывается покупателю: подобрана, ждет подбора или исключена. */
export type LinePresentation = "matched" | "pending" | "excluded";

export interface LineView {
  line: OrderLine;
  presentation: LinePresentation;
}

export interface OrderView {
  order: Order;
  scenario: Scenario;
  stage: StageContent;
  lines: LineView[];
  counts: {
    total: number;
    matched: number;
    pending: number;
    excluded: number;
  };
  /** Сумма только по оцененным позициям: необработанные в итог не попадают. */
  pricedTotalKopecks: number;
  /** Итог окончательный, когда ни одна позиция не ждет подбора. */
  isTotalFinal: boolean;
  invoice: {
    state: InvoiceState;
    number: string;
    href: string | null;
    note: string;
  };
}

const linePresentation = (line: OrderLine, scenario: Scenario): LinePresentation => {
  if (scenario.itemsView === "unresolved") {
    return "pending";
  }
  if (scenario.excludedLineIds.includes(line.id)) {
    return "excluded";
  }
  return line.status;
};

/** Сводит данные заявки и демо-состояние в один снимок для интерфейса. */
export const buildOrderView = (order: Order, scenarioId: ScenarioId): OrderView => {
  const scenario = getScenario(scenarioId);
  const lines = order.items.map((line) => ({
    line,
    presentation: linePresentation(line, scenario),
  }));

  const priced = lines.filter((entry) => entry.presentation === "matched");
  const counts = {
    total: lines.length,
    matched: priced.length,
    pending: lines.filter((entry) => entry.presentation === "pending").length,
    excluded: lines.filter((entry) => entry.presentation === "excluded").length,
  };

  return {
    order,
    scenario,
    stage: STAGE_CONTENT[scenario.stage],
    lines,
    counts,
    pricedTotalKopecks: priced.reduce((sum, entry) => sum + (entry.line.lineTotalKopecks ?? 0), 0),
    isTotalFinal: counts.pending === 0,
    invoice: {
      state: scenario.invoice,
      number: order.invoice.number,
      href: scenario.invoice === "available" ? withBasePath(order.invoice.filename) : null,
      note: order.invoice.note,
    },
  };
};
