<script setup lang="ts">
import { computed } from "vue";

import { formatKopecks, type OrderView } from "@/entities/order";
import InvoiceActions from "@/features/invoice-download/ui/InvoiceActions.vue";
import { pluralize } from "@/shared/lib/plural";
import UiBadge from "@/shared/ui/UiBadge.vue";
import UiCallout from "@/shared/ui/UiCallout.vue";
import UiCard from "@/shared/ui/UiCard.vue";

interface Props {
  view: OrderView;
}

const props = defineProps<Props>();

const hasPrices = computed(() => props.view.counts.matched > 0);
const hasInvoice = computed(() => props.view.invoice.state === "available");
const isCancelled = computed(() => props.view.scenario.stage === "cancelled");
const showCallout = computed(() => !props.view.isTotalFinal && hasPrices.value);
const waitingLabel = "Ожидает подбора";
</script>

<template>
  <UiCard label="Итог по заявке">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-sm font-semibold text-slate-900">Итог по заявке</h2>
      <UiBadge v-if="isCancelled" tone="danger" :with-dot="false">Заявка отменена</UiBadge>
      <UiBadge v-else-if="!hasInvoice" tone="neutral" :with-dot="false">
        {{ waitingLabel }}
      </UiBadge>
      <UiBadge v-else :tone="view.isTotalFinal ? 'success' : 'action'" :with-dot="false">
        {{ view.isTotalFinal ? "Окончательный" : "Предварительный" }}
      </UiBadge>
    </div>

    <p
      class="mt-3 text-3xl font-semibold tracking-tight tabular-nums"
      :class="isCancelled ? 'text-slate-500' : 'text-slate-900'"
    >
      {{ hasPrices && !isCancelled ? formatKopecks(view.pricedTotalKopecks) : "—" }}
    </p>
    <p class="mt-1 text-xs text-slate-500">
      <template v-if="isCancelled">Суммы неактуальны: заявка отменена</template>
      <template v-else-if="hasPrices">
        за {{ view.counts.matched }}
        {{
          pluralize(view.counts.matched, [
            "подобранную позицию",
            "подобранные позиции",
            "подобранных позиций",
          ])
        }}
      </template>
      <template v-else>Сумма появится, когда менеджер подберёт товары</template>
    </p>

    <p
      v-if="isCancelled"
      class="mt-4 rounded-xl bg-slate-50 px-3 py-2.5 text-[12px] leading-relaxed text-slate-500"
    >
      Счёт {{ view.invoice.number }} аннулирован. Оплата не требуется.
    </p>

    <template v-else>
      <dl class="mt-4 space-y-2 border-t border-slate-100 pt-4 text-[13px]">
        <div class="flex items-baseline justify-between gap-3">
          <dt class="text-slate-500">Подобрано</dt>
          <dd class="font-medium tabular-nums text-slate-800">
            {{ view.counts.matched }} из {{ view.counts.total }}
          </dd>
        </div>
        <div v-if="hasInvoice" class="flex items-baseline justify-between gap-3">
          <dt class="text-slate-500">В счёте</dt>
          <dd class="font-medium tabular-nums text-slate-800">
            {{ view.counts.matched }}
            {{ pluralize(view.counts.matched, ["позиция", "позиции", "позиций"]) }}
          </dd>
        </div>
        <div v-if="view.counts.pending > 0" class="flex items-baseline justify-between gap-3">
          <dt class="text-slate-500">Ожидают подбора</dt>
          <dd class="font-medium tabular-nums text-slate-800">{{ view.counts.pending }}</dd>
        </div>
        <div v-if="view.counts.excluded > 0" class="flex items-baseline justify-between gap-3">
          <dt class="text-slate-500">Исключено</dt>
          <dd class="font-medium tabular-nums text-slate-800">{{ view.counts.excluded }}</dd>
        </div>
      </dl>

      <UiCallout v-if="showCallout" tone="warning" class="mt-4">
        Итог может измениться: в счёт вошли не все позиции ({{ view.counts.matched }} из
        {{ view.counts.total }}). Он обновится, когда подбор завершится.
      </UiCallout>
    </template>

    <InvoiceActions
      v-if="view.invoice.state === 'available' && view.invoice.href !== null"
      class="mt-4"
      :href="view.invoice.href"
      :invoice-number="view.invoice.number"
    />

    <p
      v-if="view.invoice.state === 'absent'"
      class="mt-4 rounded-xl bg-slate-50 px-3 py-2.5 text-[12px] leading-relaxed text-slate-500"
    >
      Счёт ещё не выставлен: он появится после того, как менеджер подберёт товары.
    </p>

    <p
      v-if="view.invoice.state === 'available'"
      class="mt-3 text-[11px] leading-relaxed text-slate-500"
    >
      Счёт {{ view.invoice.number }}. Демонстрационный PDF: состав и статус оплаты в нем не меняются
      между демо-состояниями.
    </p>
  </UiCard>
</template>
