<script setup lang="ts">
import {
  isScenarioId,
  SCENARIO_ORDER,
  SCENARIOS,
  setScenario,
  useScenario,
} from "@/entities/order";

const scenarioId = useScenario();

const onChange = (event: Event): void => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement)) {
    return;
  }

  if (isScenarioId(target.value)) {
    setScenario(target.value);
  }
};
</script>

<template>
  <label class="flex w-full items-center gap-2 sm:w-auto">
    <span class="sr-only text-xs text-slate-500 sm:not-sr-only">Демо-состояние</span>
    <select
      :value="scenarioId"
      class="h-9 w-full cursor-pointer rounded-lg border border-slate-300 bg-white pl-2.5 pr-8 text-[13px] text-slate-800 transition-colors hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:w-auto"
      @change="onChange"
    >
      <option v-for="id in SCENARIO_ORDER" :key="id" :value="id">
        {{ SCENARIOS[id].demoLabel }}
      </option>
    </select>
  </label>
</template>
