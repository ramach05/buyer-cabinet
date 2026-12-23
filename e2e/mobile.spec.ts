import { expect, test } from "@playwright/test";

test.describe("телефон", () => {
  test("страница не скроллится вбок, итог и счет под рукой", async ({ page }) => {
    await page.goto("/");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    const bar = page.getByRole("link", { name: "Счёт PDF", exact: true });
    await expect(bar).toBeVisible();
    await expect(page.getByText("Предварительный итог")).toBeVisible();

    const box = await bar.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeLessThanOrEqual(844);
  });

  test("необработанная позиция видна как ожидание подбора", async ({ page }) => {
    await page.goto("/");

    await page.getByText("Тройник DN160/110 45°").scrollIntoViewIfNeeded();

    await expect(page.getByText("Менеджер ищет подходящий товар у поставщика")).toBeVisible();
    await expect(page.getByText("Срок после подбора")).toBeVisible();
  });

  test("счет скачивается и с телефона", async ({ page }) => {
    await page.goto("/");

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("link", { name: "Счёт PDF", exact: true }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("invoice-DEMO-853933.pdf");
  });

  test("полоса итога не закрывает футер со ссылкой на репозиторий", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });

    const link = page.getByRole("link", { name: "Исходный код на GitHub" });
    await link.scrollIntoViewIfNeeded();

    const covered = await link.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);

      return hit !== element && !element.contains(hit);
    });

    expect(covered).toBe(false);
  });

  test("у селекта демо-состояния есть доступное имя", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("combobox", { name: "Демо-состояние" })).toBeVisible();
  });

  test("на 320 px нет горизонтального скролла и футер доступен", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });

    const link = page.getByRole("link", { name: "Исходный код на GitHub" });
    await link.scrollIntoViewIfNeeded();

    const covered = await link.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);

      return hit !== element && !element.contains(hit);
    });

    expect(covered).toBe(false);
  });

  test("отмененная заявка не обещает подбор", async ({ page }) => {
    await page.goto("/?status=cancelled");

    await page.getByText("Тройник DN160/110 45°").scrollIntoViewIfNeeded();

    const row = page.locator("tbody tr").last();

    await expect(row.getByText("Без предложения", { exact: true })).toBeVisible();
    await expect(row.getByText("Срок не определён")).toBeVisible();
    await expect(row.getByText("Ожидает подбора")).toHaveCount(0);
    await expect(row.getByText("Срок после подбора")).toHaveCount(0);
  });
});
