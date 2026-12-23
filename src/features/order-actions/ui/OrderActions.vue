<script setup lang="ts">
import { computed, nextTick } from "vue";

import { setScenario, type OrderView } from "@/entities/order";
import { showToast } from "@/shared/ui/toast/toast-store";
import UiButton from "@/shared/ui/UiButton.vue";
import UiCard from "@/shared/ui/UiCard.vue";

interface Props {
  view: OrderView;
}

const props = defineProps<Props>();

const action = computed(() => props.view.scenario.buyerAction);

/** Возвращает контекст клавиатуре: карточка действия исчезает после нажатия. */
const focusOverview = async (): Promise<void> => {
  await nextTick();
  document.getElementById("order-overview")?.focus();
};

const handleConfirm = async (): Promise<void> => {
  const current = action.value;
  if (current === null) {
    return;
  }

  if (current.kind === "confirm-offer") {
    setScenario("confirmed");
    showToast("Заявка подтверждена. В прототипе это переключает демо-состояние.");
  } else {
    setScenario("offer-ready");
    showToast("Позиция исключена из предложения, итог пересчитан.");
  }

  await focusOverview();
};

const handleSecondary = async (): Promise<void> => {
  setScenario("matching");
  showToast("Позиция остаётся в подборе: поищем другого поставщика.");
  await focusOverview();
};
</script>

<template>
  <UiCard v-if="action !== null" label="Действия по заявке" class="border-brand-200 bg-brand-50/70">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0">
        <p class="text-sm font-semibold text-slate-900">{{ action.title }}</p>
        <p class="mt-1 text-[13px] leading-relaxed text-slate-600">{{ action.description }}</p>
      </div>
      <div class="flex shrink-0 flex-col gap-2 sm:flex-row">
        <UiButton @click="handleConfirm">{{ action.confirmLabel }}</UiButton>
        <UiButton
          v-if="action.secondaryLabel !== null"
          variant="secondary"
          @click="handleSecondary"
        >
          {{ action.secondaryLabel }}
        </UiButton>
      </div>
    </div>
  </UiCard>
</template>
