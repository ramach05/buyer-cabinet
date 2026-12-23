import { expect, test } from "@playwright/test";

test.describe("счет", () => {
  test("скачивается файлом с внятным именем", async ({ page }) => {
    await page.goto("/");

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("link", { name: "Скачать счёт PDF" }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("invoice-DEMO-853933.pdf");

    const path = await download.path();
    expect(path).not.toBeNull();
  });

  test("дает ссылку на открытие счета в браузере", async ({ page }) => {
    await page.goto("/");

    const link = page.getByRole("link", { name: "Открыть в браузере" });

    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("href", /invoice-demo\.pdf$/);
  });
});

test.describe("заявка", () => {
  test("показывает номер, итог по подобранным позициям и необработанную позицию", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: "№853933" })).toBeVisible();
    await expect(page.getByText("131 786 ₽", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Менеджер ищет подходящий товар у поставщика")).toBeVisible();
    await expect(page.getByText("Тройник DN160/110 45°")).toBeVisible();
  });

  test("держит оплату отдельно от обработки", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("region", { name: "Оплата" })).toContainText("Ожидает оплаты");
    await expect(page.getByRole("region", { name: "Оплата" })).toContainText(
      "Оплата не меняет статус обработки",
    );
  });

  test("переключает состояния через адрес страницы", async ({ page }) => {
    await page.goto("/?status=offer-ready");

    await expect(page.getByText("Предложение готово — проверьте состав и сумму")).toBeVisible();
    await expect(page.getByText("Окончательный")).toBeVisible();

    await page.getByRole("button", { name: "Подтвердить заявку" }).click();

    await expect(page).toHaveURL(/\?status=confirmed/);
    await expect(page.getByText("Заявка передана в отгрузку")).toBeVisible();
  });

  test("не предлагает счет в отмененной заявке", async ({ page }) => {
    await page.goto("/?status=cancelled");

    await expect(
      page
        .getByRole("region", { name: "Итог по заявке" })
        .getByText("Заявка отменена", { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Скачать счёт PDF" })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Оплата" })).toContainText("Счёт аннулирован");
  });

  test("ведет покупателя по ветке уточнения", async ({ page }) => {
    await page.goto("/?status=clarification");

    await page.getByRole("button", { name: "Исключить из предложения" }).click();

    await expect(page).toHaveURL(/\?status=offer-ready/);
    await expect(page.getByText("Окончательный")).toBeVisible();

    await page.getByRole("button", { name: "Подтвердить заявку" }).click();

    await expect(page).toHaveURL(/\?status=confirmed/);
    await expect(page.getByText("Заявка передана в отгрузку")).toBeVisible();
  });

  test("не называет оплаченную сумму долгом", async ({ page }) => {
    await page.goto("/?status=shipped");

    const payment = page.getByRole("region", { name: "Оплата" });

    await expect(payment).toContainText("Оплачено");
    await expect(payment).not.toContainText("К оплате");
  });

  test("показывает оплату, не меняя этап обработки", async ({ page }) => {
    await page.goto("/?status=matching-paid");

    await expect(page.getByRole("region", { name: "Оплата" })).toContainText("Оплачено");
    await expect(page.getByText("Менеджер подбирает товары у поставщиков")).toBeVisible();
    await expect(page.getByText("Предварительный", { exact: true })).toBeVisible();
  });

  test("на раннем этапе не показывает счет и предварительный итог", async ({ page }) => {
    await page.goto("/?status=received");

    const summary = page.getByRole("region", { name: "Итог по заявке" });

    await expect(summary).toContainText("Ожидает подбора");
    await expect(summary).not.toContainText("Предварительный");
    await expect(summary).not.toContainText("В счёте");
  });

  test("ведет клавиатурой к действию и возвращает фокус в заявку", async ({ page }) => {
    await page.goto("/?status=clarification");

    await page.keyboard.press("Tab");
    await expect(page.getByRole("combobox", { name: "Демо-состояние" })).toBeFocused();

    await page.keyboard.press("Tab");
    const primary = page.getByRole("button", { name: "Исключить из предложения" });
    await expect(primary).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\?status=offer-ready/);
    await expect(page.locator("#order-overview")).toBeFocused();
  });

  test("переключает состояние без ошибок в консоли", async ({ page }) => {
    const errors: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(message.text());
      }
    });
    page.on("pageerror", (error) => {
      errors.push(error.message);
    });

    await page.goto("/?status=clarification");
    await page.getByRole("button", { name: "Исключить из предложения" }).click();

    await expect(page.getByText("Окончательный")).toBeVisible();
    expect(errors).toEqual([]);
  });
});
