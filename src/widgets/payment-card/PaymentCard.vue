<script setup lang="ts">
import { computed } from "vue";

import { formatKopecks, PAYMENT_CONTENT, type OrderView } from "@/entities/order";
import UiBadge from "@/shared/ui/UiBadge.vue";
import UiCard from "@/shared/ui/UiCard.vue";

interface Props {
  view: OrderView;
}

const props = defineProps<Props>();

const payment = computed(() => PAYMENT_CONTENT[props.view.scenario.payment]);
const invoiceNumber = computed(() =>
  props.view.invoice.state === "absent" ? "—" : props.view.invoice.number,
);
const amount = computed(() =>
  props.view.scenario.payment === "unpaid" ||
  props.view.scenario.payment === "paid" ||
  props.view.scenario.payment === "refunded"
    ? formatKopecks(props.view.pricedTotalKopecks)
    : "—",
);
const amountLabel = computed(() => {
  if (props.view.scenario.payment === "paid") {
    return "Оплачено";
  }
  if (props.view.scenario.payment === "refunded") {
    return "Возвращено";
  }
  return "К оплате";
});
const hasAmount = computed(() => amount.value !== "—");
</script>

<template>
  <UiCard label="Оплата" compact>
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-sm font-semibold text-slate-900">Оплата</h2>
      <UiBadge :tone="payment.tone">{{ payment.label }}</UiBadge>
    </div>

    <p class="mt-2 text-[13px] leading-relaxed text-slate-600">{{ payment.hint }}</p>

    <dl class="mt-3 space-y-1.5 text-[13px]">
      <div class="flex items-baseline justify-between gap-3">
        <dt class="text-slate-500">Счёт</dt>
        <dd class="font-medium text-slate-800">{{ invoiceNumber }}</dd>
      </div>
      <div v-if="hasAmount" class="flex items-baseline justify-between gap-3">
        <dt class="text-slate-500">{{ amountLabel }}</dt>
        <dd class="font-medium tabular-nums text-slate-800">{{ amount }}</dd>
      </div>
    </dl>

    <details v-if="view.scenario.payment === 'unpaid'" class="mt-3 border-t border-slate-100 pt-3">
      <summary
        class="cursor-pointer rounded py-2.5 text-xs font-medium text-brand-700 hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        Как оплатить
      </summary>
      <ol class="mt-2 list-decimal space-y-1 pl-4 text-[12px] leading-relaxed text-slate-600">
        <li>Скачайте счёт в блоке итога и проверьте состав.</li>
        <li>
          Оплатите по реквизитам из счёта: в демонстрационном документе банковских реквизитов нет.
        </li>
        <li>Менеджер отметит оплату в счёте. Статус обработки от этого не зависит.</li>
      </ol>
    </details>

    <p class="mt-3 text-[11px] leading-relaxed text-slate-500">
      Оплата не меняет статус обработки: это два независимых процесса.
    </p>
  </UiCard>
</template>
