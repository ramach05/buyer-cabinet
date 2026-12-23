import { shallowRef, type Ref } from "vue";

import { DEFAULT_SCENARIO_ID, isScenarioId, type ScenarioId } from "./scenario";

const QUERY_KEY = "status";

const readScenario = (): ScenarioId => {
  const value = new URLSearchParams(window.location.search).get(QUERY_KEY);
  return isScenarioId(value) ? value : DEFAULT_SCENARIO_ID;
};

const scenarioId = shallowRef<ScenarioId>(readScenario());

/** Переключает демо-состояние и фиксирует его в адресе, чтобы ссылкой можно было поделиться. */
export const setScenario = (id: ScenarioId): void => {
  const url = new URL(window.location.href);

  if (id === DEFAULT_SCENARIO_ID) {
    url.searchParams.delete(QUERY_KEY);
  } else {
    url.searchParams.set(QUERY_KEY, id);
  }

  window.history.replaceState(window.history.state, "", url);
  scenarioId.value = id;
};

/** Демо-состояние заявки: сценарий из адресной строки на старте, дальше общий ref. */
export const useScenario = (): Readonly<Ref<ScenarioId>> => scenarioId;
