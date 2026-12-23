export { demoOrder } from "./api/order";
export { formatKopecks, formatQuantity, type MoneyOptions } from "./lib/money";
export {
  DEFAULT_SCENARIO_ID,
  getScenario,
  isScenarioId,
  PAYMENT_CONTENT,
  PROCESSING_STEPS,
  SCENARIO_ORDER,
  SCENARIOS,
  STAGE_CONTENT,
  type BuyerAction,
  type BuyerActionKind,
  type InvoiceState,
  type ItemsView,
  type PaymentContent,
  type ProcessingStep,
  type Scenario,
  type ScenarioId,
  type StageContent,
  type StageTone,
} from "./model/scenario";
export type {
  InvoiceInfo,
  LineStatus,
  Order,
  OrderLine,
  Payer,
  PaymentStatus,
  ProcessingStage,
} from "./model/types";
export { buildOrderView, type LinePresentation, type LineView, type OrderView } from "./model/view";
export { setScenario, useScenario } from "./model/scenario-store";
