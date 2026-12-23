import "@fontsource-variable/inter";

import { createApp } from "vue";

import App from "./App.vue";
import "./styles/index.css";

const container = document.getElementById("root");

if (container === null) {
  throw new Error("Не найден контейнер #root");
}

createApp(App).mount(container);
