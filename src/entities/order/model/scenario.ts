import type { PaymentStatus, ProcessingStage } from "./types";

export interface ProcessingStep {
  id: Exclude<ProcessingStage, "clarification" | "cancelled">;
  label: string;
  /** Подпись под шагом в степпере на широком экране. */
  caption: string;
}

/** Пять шагов основного пути: ветки и отмена в цепочку не входят. */
export const PROCESSING_STEPS: readonly ProcessingStep[] = [
  { id: "received", label: "Заявка получена", caption: "Проверяем состав" },
  { id: "matching", label: "Подбираем товары", caption: "Ищем у поставщиков" },
  { id: "offer-ready", label: "Предложение готово", caption: "Ждём вашего решения" },
  { id: "confirmed", label: "Подтверждена", caption: "Готовим к отгрузке" },
  { id: "shipped", label: "Отгружена", caption: "В пути к вам" },
];

export type StageTone = "neutral" | "progress" | "action" | "success" | "danger";

export interface StageContent {
  /** Название статуса в шапке заявки. */
  title: string;
  tone: StageTone;
  /** Что происходит сейчас. */
  headline: string;
  /** Что будет дальше. */
  nextStep: string;
  /** Этапы цепочки, которые уже пройдены. */
  completedSteps: number;
}

export const STAGE_CONTENT: Record<ProcessingStage, StageContent> = {
  received: {
    title: "Заявка получена",
    tone: "neutral",
    headline: "Заявка поступила в обработку",
    nextStep: "Менеджер проверит состав и начнёт подбор товаров у поставщиков.",
    completedSteps: 0,
  },
  matching: {
    title: "Подбираем товары",
    tone: "progress",
    headline: "Менеджер подбирает товары у поставщиков",
    nextStep:
      "Как только подберём последнюю позицию, пришлём финальное предложение и обновим счёт.",
    completedSteps: 1,
  },
  clarification: {
    title: "Нужно уточнение",
    tone: "action",
    headline: "По одной позиции требуется уточнение",
    nextStep:
      "Исключите позицию из предложения или оставьте в подборе — после этого подготовим финальное предложение.",
    completedSteps: 1,
  },
  "offer-ready": {
    title: "Предложение готово",
    tone: "action",
    headline: "Предложение готово — проверьте состав и сумму",
    nextStep: "После подтверждения передадим заявку в отгрузку.",
    completedSteps: 2,
  },
  confirmed: {
    title: "Заявка подтверждена",
    tone: "success",
    headline: "Заявка передана в отгрузку",
    nextStep: "Соберём товары и передадим в доставку в сроки, указанные в позициях.",
    completedSteps: 3,
  },
  shipped: {
    title: "Отгружена",
    tone: "success",
    headline: "Заказ отгружен",
    nextStep: "Сроки доставки указаны в позициях; вопросы по доставке — менеджеру.",
    completedSteps: 4,
  },
  cancelled: {
    title: "Заявка отменена",
    tone: "danger",
    headline: "Заявка отменена",
    nextStep: "Если товары всё ещё нужны, оформите новую заявку — менеджер поможет.",
    completedSteps: 0,
  },
};

export interface PaymentContent {
  label: string;
  tone: StageTone;
  hint: string;
}

export const PAYMENT_CONTENT: Record<PaymentStatus, PaymentContent> = {
  "not-issued": {
    label: "Счёт не выставлен",
    tone: "neutral",
    hint: "Счёт появится после того, как менеджер подберёт товары.",
  },
  unpaid: {
    label: "Ожидает оплаты",
    tone: "action",
    hint: "Счёт выставлен по подобранным позициям и ждёт оплаты.",
  },
  paid: {
    label: "Оплачено",
    tone: "success",
    hint: "Оплата по счёту прошла.",
  },
  refunded: {
    label: "Возврат",
    tone: "progress",
    hint: "Деньги по счёту возвращены покупателю.",
  },
  "invoice-cancelled": {
    label: "Счёт аннулирован",
    tone: "danger",
    hint: "Счёт аннулирован вместе с заявкой. Оплата не требуется.",
  },
};

export type ScenarioId =
  | "received"
  | "matching"
  | "matching-paid"
  | "clarification"
  | "offer-ready"
  | "confirmed"
  | "shipped"
  | "cancelled";

export const DEFAULT_SCENARIO_ID: ScenarioId = "matching";

/** Состояние счета: счет либо можно скачать, либо он аннулирован/еще не выставлен. */
export type InvoiceState = "available" | "cancelled" | "absent";

/** Часть строк показывается без цен: на раннем этапе подбор еще не начался. */
export type ItemsView = "as-is" | "unresolved";

export type BuyerActionKind = "confirm-offer" | "resolve-line";

export interface BuyerAction {
  kind: BuyerActionKind;
  title: string;
  description: string;
  confirmLabel: string;
  /** Вторая кнопка: оставить позицию в подборе. */
  secondaryLabel: string | null;
}

/** Насколько заметной должна быть необработанная строка. */
export type PendingTone = "neutral" | "warning";

export interface Scenario {
  id: ScenarioId;
  /** Название в переключателе демо-состояний. */
  demoLabel: string;
  stage: ProcessingStage;
  payment: PaymentStatus;
  invoice: InvoiceState;
  itemsView: ItemsView;
  /** Позиции, исключенные из предложения после подбора. */
  excludedLineIds: readonly number[];
  buyerAction: BuyerAction | null;
  /** Подпись необработанной позиции в таблице для текущего этапа. */
  pendingNote: string;
  /** Название необработанной позиции на узком экране. */
  pendingLabel: string;
  /** Срок отгрузки для необработанной позиции. */
  pendingShipping: string;
  /** neutral для ожидания и отмены, warning для активного подбора. */
  pendingTone: PendingTone;
}

const CONFIRM_ACTION: BuyerAction = {
  kind: "confirm-offer",
  title: "Проверьте предложение",
  description:
    "Состав и сумма ниже. Подтвердите заявку, чтобы мы начали отгрузку, или задайте вопрос менеджеру.",
  confirmLabel: "Подтвердить заявку",
  secondaryLabel: null,
};

/** Все состояния прототипа: демо-данные совпадают с дефолтным состоянием. */
export const SCENARIOS: Record<ScenarioId, Scenario> = {
  received: {
    id: "received",
    demoLabel: "Заявка получена",
    stage: "received",
    payment: "not-issued",
    invoice: "absent",
    itemsView: "unresolved",
    excludedLineIds: [],
    buyerAction: null,
    pendingNote: "Позиция ещё не обработана: менеджер начнёт подбор после проверки состава.",
    pendingLabel: "Ожидает подбора",
    pendingShipping: "Срок после подбора",
    pendingTone: "neutral",
  },
  matching: {
    id: "matching",
    demoLabel: "Подбираем товары (по умолчанию)",
    stage: "matching",
    payment: "unpaid",
    invoice: "available",
    itemsView: "as-is",
    excludedLineIds: [],
    buyerAction: null,
    pendingNote: "Менеджер ищет подходящий товар у поставщика. Позиция не включена в счёт.",
    pendingLabel: "Ожидает подбора",
    pendingShipping: "Срок после подбора",
    pendingTone: "warning",
  },
  "matching-paid": {
    id: "matching-paid",
    demoLabel: "Подбираем товары, счёт оплачен",
    stage: "matching",
    payment: "paid",
    invoice: "available",
    itemsView: "as-is",
    excludedLineIds: [],
    buyerAction: null,
    pendingNote: "Менеджер ищет подходящий товар у поставщика. Позиция не включена в счёт.",
    pendingLabel: "Ожидает подбора",
    pendingShipping: "Срок после подбора",
    pendingTone: "warning",
  },
  clarification: {
    id: "clarification",
    demoLabel: "Нужно уточнение по позиции",
    stage: "clarification",
    payment: "unpaid",
    invoice: "available",
    itemsView: "as-is",
    excludedLineIds: [],
    buyerAction: {
      kind: "resolve-line",
      title: "Позиция 10: Тройник DN160/110 45°",
      description:
        "Подходящего товара у поставщика не нашлось. Исключите позицию из предложения или оставьте в подборе — поищем у другого поставщика.",
      confirmLabel: "Исключить из предложения",
      secondaryLabel: "Оставить в подборе",
    },
    pendingNote:
      "Подходящего товара у поставщика не нашлось. Решите, что делать с позицией, в блоке действий.",
    pendingLabel: "Нужно уточнение",
    pendingShipping: "Срок после подбора",
    pendingTone: "warning",
  },
  "offer-ready": {
    id: "offer-ready",
    demoLabel: "Предложение готово",
    stage: "offer-ready",
    payment: "unpaid",
    invoice: "available",
    itemsView: "as-is",
    excludedLineIds: [10],
    buyerAction: CONFIRM_ACTION,
    pendingNote: "Позиция не вошла в предложение: подходящего товара у поставщика нет.",
    pendingLabel: "Без предложения",
    pendingShipping: "Срок не указан",
    pendingTone: "neutral",
  },
  confirmed: {
    id: "confirmed",
    demoLabel: "Заявка подтверждена",
    stage: "confirmed",
    payment: "unpaid",
    invoice: "available",
    itemsView: "as-is",
    excludedLineIds: [10],
    buyerAction: null,
    pendingNote: "Позиция не вошла в предложение: подходящего товара у поставщика нет.",
    pendingLabel: "Без предложения",
    pendingShipping: "Срок не указан",
    pendingTone: "neutral",
  },
  shipped: {
    id: "shipped",
    demoLabel: "Отгружена",
    stage: "shipped",
    payment: "paid",
    invoice: "available",
    itemsView: "as-is",
    excludedLineIds: [10],
    buyerAction: null,
    pendingNote: "Позиция не вошла в предложение: подходящего товара у поставщика нет.",
    pendingLabel: "Без предложения",
    pendingShipping: "Срок не указан",
    pendingTone: "neutral",
  },
  cancelled: {
    id: "cancelled",
    demoLabel: "Заявка отменена",
    stage: "cancelled",
    payment: "invoice-cancelled",
    invoice: "cancelled",
    itemsView: "as-is",
    excludedLineIds: [],
    buyerAction: null,
    pendingNote: "Позиция осталась без предложения: заявка отменена.",
    pendingLabel: "Без предложения",
    pendingShipping: "Срок не определён",
    pendingTone: "neutral",
  },
};

/** Демо-сценарии в порядке цепочки: переключатель читается как история заявки. */
export const SCENARIO_ORDER: readonly ScenarioId[] = [
  "received",
  "matching",
  "matching-paid",
  "clarification",
  "offer-ready",
  "confirmed",
  "shipped",
  "cancelled",
];

export const isScenarioId = (value: string | null): value is ScenarioId =>
  value !== null && Object.hasOwn(SCENARIOS, value);

export const getScenario = (id: ScenarioId): Scenario => SCENARIOS[id];
