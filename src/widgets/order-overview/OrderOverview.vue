<script setup lang="ts">
import { computed } from "vue";

import type { OrderView } from "@/entities/order";
import UiBadge from "@/shared/ui/UiBadge.vue";
import UiCard from "@/shared/ui/UiCard.vue";

interface Props {
  view: OrderView;
}

const props = defineProps<Props>();

const isCancelled = computed(() => props.view.scenario.stage === "cancelled");
const processed = computed(() => props.view.counts.matched + props.view.counts.excluded);
const progress = computed(() => Math.round((processed.value / props.view.counts.total) * 100));
const progressNote = computed(() => {
  const { matched, excluded, total } = props.view.counts;
  if (excluded === 0) {
    return `${matched} из ${total} подобрано`;
  }

  return `${matched} из ${total} подобрано, ${excluded} ${excluded === 1 ? "исключена" : "исключены"}`;
});
</script>

<template>
  <UiCard
    id="order-overview"
    label="Заявка"
    tabindex="-1"
    class="focus:outline-2 focus:outline-offset-4 focus:outline-brand-500"
  >
    <p class="sr-only" role="status" aria-live="polite">Статус заявки: {{ view.stage.title }}.</p>

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Заявка</p>
        <h1 class="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          №{{ view.order.number }}
        </h1>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <UiBadge v-if="view.scenario.buyerAction !== null" tone="action"
          >Нужно ваше действие</UiBadge
        >
        <UiBadge :tone="view.stage.tone">{{ view.stage.title }}</UiBadge>
      </div>
    </div>

    <dl class="mt-5 grid gap-4 sm:grid-cols-2">
      <div>
        <dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Что сейчас</dt>
        <dd class="mt-1 text-sm leading-relaxed text-slate-700">{{ view.stage.headline }}</dd>
      </div>
      <div>
        <dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Что дальше</dt>
        <dd class="mt-1 text-sm leading-relaxed text-slate-700">{{ view.stage.nextStep }}</dd>
      </div>
    </dl>

    <div v-if="!isCancelled" class="mt-5 flex items-center gap-3">
      <div
        role="progressbar"
        :aria-valuemin="0"
        :aria-valuemax="view.counts.total"
        :aria-valuenow="processed"
        :aria-valuetext="progressNote"
        aria-label="Обработано позиций"
        class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          class="h-full rounded-full bg-brand-500 transition-[width] duration-300 motion-reduce:transition-none"
          :style="{ width: progress + '%' }"
        />
      </div>
      <span class="shrink-0 text-xs tabular-nums text-slate-500">{{ progressNote }}</span>
    </div>

    <p v-else class="mt-5 text-xs text-slate-500">
      Обработка остановлена: подобрано {{ view.counts.matched }} из {{ view.counts.total }}.
    </p>
  </UiCard>
</template>
