import { chromium } from "@playwright/test";
import { preview } from "vite";

const PORT = 4174;

const shots = [
  { name: "desktop-default", path: "/", viewport: { width: 1440, height: 960 } },
  {
    name: "desktop-offer-ready",
    path: "/?status=offer-ready",
    viewport: { width: 1440, height: 960 },
  },
  {
    name: "desktop-clarification",
    path: "/?status=clarification",
    viewport: { width: 1440, height: 960 },
  },
  { name: "desktop-shipped", path: "/?status=shipped", viewport: { width: 1440, height: 960 } },
  { name: "desktop-cancelled", path: "/?status=cancelled", viewport: { width: 1440, height: 960 } },
];

const mobileShots = [
  { name: "mobile-default", path: "/", scrollTo: 0 },
  { name: "mobile-pending", path: "/", scrollToText: "Тройник DN160/110 45°" },
  { name: "mobile-offer-ready", path: "/?status=offer-ready", scrollTo: 0 },
];

const server = await preview({ preview: { port: PORT, strictPort: true } });
const browser = await chromium.launch();

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const desktopPage = await desktop.newPage();

  for (const shot of shots) {
    await desktopPage.goto(`http://localhost:${PORT}${shot.path}`, { waitUntil: "networkidle" });
    await desktopPage.screenshot({ path: `docs/screenshots/${shot.name}.png`, fullPage: true });
    console.log("saved", shot.name);
  }

  await desktop.close();

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobile.newPage();

  for (const shot of mobileShots) {
    await mobilePage.goto(`http://localhost:${PORT}${shot.path}`, { waitUntil: "networkidle" });

    if (shot.scrollToText !== undefined) {
      await mobilePage.getByText(shot.scrollToText).scrollIntoViewIfNeeded();
      await mobilePage.evaluate(() => window.scrollBy(0, -120));
    } else {
      await mobilePage.evaluate((top) => window.scrollTo(0, top), shot.scrollTo);
    }

    await mobilePage.waitForTimeout(200);
    await mobilePage.screenshot({ path: `docs/screenshots/${shot.name}.png` });
    console.log("saved", shot.name);
  }

  await mobile.close();
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
