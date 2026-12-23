const shortFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const exactFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export interface MoneyOptions {
  /** Копейки в счете и таблице: 2 038,00 ₽. Без флага — округленный итог: 131 786 ₽. */
  exact?: boolean;
}

/** Форматирует сумму из копеек: деньги делим на 100 только на выводе. */
export const formatKopecks = (kopecks: number, options: MoneyOptions = {}): string => {
  const formatter = options.exact === true ? exactFormatter : shortFormatter;
  return formatter.format(kopecks / 100);
};

/** Количество с единицей измерения: 8 шт. */
export const formatQuantity = (quantity: number, unit: string): string =>
  `${quantity.toLocaleString("ru-RU")} ${unit}`;
