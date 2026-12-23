<script setup lang="ts">
import { computed } from "vue";

import { PROCESSING_STEPS, type OrderView } from "@/entities/order";
import { cn } from "@/shared/lib/cn";
import UiCard from "@/shared/ui/UiCard.vue";
import UiIcon from "@/shared/ui/UiIcon.vue";

interface Props {
  view: OrderView;
}

const props = defineProps<Props>();

const isCancelled = computed(() => props.view.scenario.stage === "cancelled");
const currentIndex = computed(() => props.view.stage.completedSteps);
const currentCaption = computed(() =>
  props.view.scenario.stage === "clarification" ? "Пауза" : "Сейчас",
);

const isDone = (index: number): boolean => !isCancelled.value && index < currentIndex.value;
const isCurrent = (index: number): boolean => !isCancelled.value && index === currentIndex.value;
const stepCaption = (index: number): string => {
  if (isCurrent(index)) {
    return currentCaption.value;
  }

  return isDone(index) ? "Пройдено" : "Далее";
};
</script>

<template>
  <UiCard label="Этапы обработки" compact class="sm:p-5">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-sm font-semibold text-slate-900">Этапы обработки</h2>
      <span class="text-[11px] text-slate-500">Оплата учитывается отдельно</span>
    </div>

    <ol class="mt-3 grid gap-1.5 sm:grid-cols-5 sm:gap-2">
      <li
        v-for="(step, index) in PROCESSING_STEPS"
        :key="step.id"
        :aria-current="isCurrent(index) ? 'step' : undefined"
        :class="
          cn(
            'flex items-center gap-2.5 rounded-xl px-2.5 py-2 ring-1 ring-inset sm:flex-col sm:items-start sm:gap-1.5 sm:px-3',
            isCurrent(index) && 'bg-brand-50 ring-brand-200',
            isDone(index) && 'bg-white ring-transparent',
            !isDone(index) && !isCurrent(index) && 'bg-slate-50/70 ring-transparent',
          )
        "
      >
        <span
          aria-hidden="true"
          :class="
            cn(
              'grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold',
              isDone(index) && 'bg-emerald-500 text-white',
              isCurrent(index) && 'bg-brand-600 text-white ring-4 ring-brand-100',
              !isDone(index) && !isCurrent(index) && 'bg-slate-200 text-slate-500',
            )
          "
        >
          <UiIcon v-if="isDone(index)" name="check" class="size-3.5" />
          <template v-else>{{ index + 1 }}</template>
        </span>
        <span class="min-w-0">
          <span
            :class="
              cn(
                'block text-[13px] leading-tight',
                isCurrent(index) && 'font-semibold text-slate-900',
                isDone(index) && 'text-slate-600',
                !isDone(index) && !isCurrent(index) && 'text-slate-500',
              )
            "
          >
            {{ step.label }}
          </span>
          <span v-if="!isCancelled" class="mt-0.5 block text-[11px] leading-tight text-slate-600">
            {{ stepCaption(index) }}
          </span>
        </span>
      </li>
    </ol>

    <p v-if="isCancelled" class="mt-3 text-xs text-rose-600">
      Заявка отменена: этапы обработки остановлены.
    </p>
  </UiCard>
</template>
