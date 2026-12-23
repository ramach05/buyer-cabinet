/** Домен заявки: одна строка — одна позиция каталога клиента и подобранный товар поставщика. */
export type LineStatus = "matched" | "pending";

/** Ось оплаты живет отдельно от обработки заявки. */
export type PaymentStatus = "not-issued" | "unpaid" | "paid" | "refunded" | "invoice-cancelled";

/** Этап обработки входящей заявки глазами покупателя. */
export type ProcessingStage =
  "received" | "matching" | "clarification" | "offer-ready" | "confirmed" | "shipped" | "cancelled";

export interface OrderLine {
  id: number;
  /** Название из заявки покупателя. */
  clientName: string;
  /** Название у поставщика; null, пока позиция не подобрана. */
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  /** Цена в копейках: денежные суммы не хранятся во float. */
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: LineStatus;
}

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  isTraining: boolean;
  note: string;
}

export interface Order {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: "RUB";
  totalKopecks: number;
  payer: Payer;
  invoice: InvoiceInfo;
  items: OrderLine[];
  processingNote: string;
}
