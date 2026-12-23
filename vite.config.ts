import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

const BASE_PATH = process.env.BASE_PATH ?? "/";

/** Сабсеты Inter, которые нужны первому экрану: кириллица, латиница и знак рубля. */
const FIRST_SCREEN_FONTS = /inter-(cyrillic|latin|latin-ext)-wght-normal.*\.woff2$/;

/** Ставит preload шрифтам, которые иначе находятся только после разбора CSS. */
const preloadFirstScreenFonts = (): Plugin => ({
  name: "preload-first-screen-fonts",
  enforce: "post",
  transformIndexHtml(html, ctx) {
    const fonts = Object.values(ctx.bundle ?? {})
      .filter((item) => item.type === "asset" && FIRST_SCREEN_FONTS.test(item.fileName))
      .map((item) => item.fileName);

    return {
      html,
      tags: fonts.map((fileName) => ({
        tag: "link",
        attrs: {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: `${BASE_PATH}${fileName}`,
          crossorigin: "",
        },
        injectTo: "head" as const,
      })),
    };
  },
});

/**
 * BASE_PATH keeps the build portable: `/` locally, `/<repo>/` on GitHub Pages.
 */
export default defineConfig({
  base: BASE_PATH,
  plugins: [vue(), tailwindcss(), preloadFirstScreenFonts()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
  preview: {
    port: 4173,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.ts"],
    css: false,
    restoreMocks: true,
  },
});
