/** Добавляет базовый путь сборки, чтобы ассеты работали и на GitHub Pages. */
export const withBasePath = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
