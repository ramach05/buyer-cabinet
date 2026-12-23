import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/vue";
import { afterEach } from "vitest";

import { DEFAULT_SCENARIO_ID } from "@/entities/order/model/scenario";
import { setScenario } from "@/entities/order/model/scenario-store";
import { resetToasts } from "@/shared/ui/toast/toast-store";

afterEach(() => {
  cleanup();
  resetToasts();
  setScenario(DEFAULT_SCENARIO_ID);
  window.history.replaceState(null, "", "/");
});
