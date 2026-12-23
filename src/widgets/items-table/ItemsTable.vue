<script setup lang="ts">
import { computed } from "vue";

import { formatKopecks, formatQuantity, type OrderView } from "@/entities/order";
import { cn } from "@/shared/lib/cn";
import { pluralize } from "@/shared/lib/plural";
import UiBadge from "@/shared/ui/UiBadge.vue";
import UiCard from "@/shared/ui/UiCard.vue";

interface Props {
  view: OrderView;
}

const props = defineProps<Props>();

type PendingTone = OrderView["scenario"]["pendingTone"];

const PENDING_ROW: Record<PendingTone, string> = {
  neutral: "bg-slate-50/70",
  warning: "bg-amber-50/60",
};

const PENDING_NOTE: Record<PendingTone, string> = {
  neutral: "bg-slate-100 text-slate-600",
  warning: "bg-amber-100/70 text-amber-900",
};

const rows = computed(() =>
  props.view.lines.map((entry) => {
    const { line, presentation } = entry;
    const isMatched = presentation === "matched";
    const isPending = presentation === "pending";

    return {
      line,
      presentation,
      isMatched,
      isPending,
      label: isPending ? props.view.scenario.pendingLabel : "Исключена",
      shippingText: isMatched
        ? (line.shippingEta ?? "Срок не указан")
        : isPending
          ? props.view.scenario.pendingShipping
          : "Срок не указан",
      noteTone: props.view.scenario.pendingTone,
    };
  }),
);
</script>

<template>
  <UiCard label="Позиции заявки" class="overflow-hidden p-0">
    <header
      class="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:px-6"
    >
      <div class="min-w-0">
        <h2 class="text-sm font-semibold text-slate-900">Позиции заявки</h2>
        <p class="mt-0.5 text-xs text-slate-500">
          Названия в заявке и у поставщика могут отличаться: связь видна в каждой строке.
        </p>
      </div>
      <span class="shrink-0 text-xs tabular-nums text-slate-500">
        {{ view.counts.total }}
        {{ pluralize(view.counts.total, ["позиция", "позиции", "позиций"]) }}
      </span>
    </header>

    <table class="w-full border-collapse text-sm">
      <caption class="sr-only">
        Позиции заявки: что заказал покупатель, что предложил поставщик, количество, цена, сумма и
        срок отгрузки
      </caption>
      <thead class="hidden lg:table-header-group">
        <tr
          class="border-b border-slate-100 text-left text-[11px] uppercase tracking-wide text-slate-500"
        >
          <th scope="col" class="w-10 py-2.5 pl-5 pr-2 font-medium">№</th>
          <th scope="col" class="py-2.5 pr-4 font-medium">Позиция</th>
          <th scope="col" class="py-2.5 pr-4 text-right font-medium">Кол-во</th>
          <th scope="col" class="py-2.5 pr-4 text-right font-medium">Цена</th>
          <th scope="col" class="py-2.5 pr-4 text-right font-medium">Сумма</th>
          <th scope="col" class="py-2.5 pr-5 font-medium">Отгрузка</th>
        </tr>
      </thead>
      <tbody class="block lg:table-row-group">
        <tr
          v-for="row in rows"
          :key="row.line.id"
          :class="
            cn(
              'block border-b border-slate-100 last:border-0 lg:table-row',
              row.isPending && PENDING_ROW[row.noteTone],
              row.presentation === 'excluded' && 'bg-slate-50/70',
            )
          "
        >
          <td class="hidden lg:table-cell lg:w-10 lg:py-4 lg:pl-5 lg:pr-2 lg:align-top">
            <span class="text-xs font-medium tabular-nums text-slate-500">{{ row.line.id }}</span>
          </td>

          <td class="block px-4 pt-3 lg:table-cell lg:px-0 lg:py-4 lg:pr-4 lg:align-top">
            <div class="mb-1 flex flex-wrap items-center gap-2 lg:hidden">
              <span class="text-xs font-semibold tabular-nums text-slate-500">
                Позиция {{ row.line.id }}
              </span>
              <UiBadge
                v-if="!row.isMatched"
                :tone="row.noteTone === 'neutral' ? 'neutral' : 'action'"
                :with-dot="false"
              >
                {{ row.label }}
              </UiBadge>
            </div>

            <p class="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Вы заказали
            </p>
            <p class="mt-0.5 text-sm font-medium leading-snug text-slate-900">
              {{ row.line.clientName }}
            </p>

            <div v-if="row.isMatched && row.line.supplierName !== null" class="mt-2">
              <p class="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Предложено
              </p>
              <p class="mt-0.5 text-sm leading-snug text-slate-600">{{ row.line.supplierName }}</p>
              <p v-if="row.line.supplierSku !== null" class="mt-1">
                <span
                  class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600"
                >
                  {{ row.line.supplierSku }}
                </span>
              </p>
            </div>

            <p
              v-if="row.isPending"
              :class="
                cn(
                  'mt-2 rounded-lg px-2.5 py-2 text-[12px] leading-snug',
                  PENDING_NOTE[row.noteTone],
                )
              "
            >
              {{ view.scenario.pendingNote }}
            </p>

            <p
              v-if="row.presentation === 'excluded'"
              class="mt-2 rounded-lg bg-slate-100 px-2.5 py-2 text-[12px] leading-snug text-slate-600"
            >
              Исключена из предложения: подходящего товара у поставщика нет.
            </p>
          </td>

          <td
            class="flex items-center justify-between gap-3 px-4 py-1 lg:table-cell lg:w-[5.5rem] lg:whitespace-nowrap lg:px-0 lg:py-4 lg:pr-4 lg:text-right lg:align-top"
          >
            <span class="text-xs text-slate-500 lg:hidden">Количество</span>
            <span class="text-sm tabular-nums text-slate-700">
              {{ formatQuantity(row.line.quantity, row.line.unit) }}
            </span>
          </td>

          <td
            class="flex items-center justify-between gap-3 px-4 py-1 lg:table-cell lg:w-24 lg:whitespace-nowrap lg:px-0 lg:py-4 lg:pr-4 lg:text-right lg:align-top"
          >
            <span class="text-xs text-slate-500 lg:hidden">Цена</span>
            <span class="text-sm tabular-nums text-slate-700">
              {{
                row.isMatched && row.line.unitPriceKopecks !== null
                  ? formatKopecks(row.line.unitPriceKopecks, { exact: true })
                  : "—"
              }}
            </span>
          </td>

          <td
            :class="
              cn(
                'flex items-center justify-between gap-3 px-4 py-1 lg:table-cell lg:w-28 lg:whitespace-nowrap lg:px-0 lg:py-4 lg:pr-4 lg:text-right lg:align-top',
                !row.isMatched && 'lg:text-slate-500',
              )
            "
          >
            <span class="text-xs text-slate-500 lg:hidden">Сумма</span>
            <span
              :class="
                cn(
                  'tabular-nums',
                  row.isMatched ? 'text-sm font-semibold text-slate-900' : 'text-sm text-slate-500',
                )
              "
            >
              {{
                row.isMatched && row.line.lineTotalKopecks !== null
                  ? formatKopecks(row.line.lineTotalKopecks, { exact: true })
                  : "—"
              }}
            </span>
          </td>

          <td
            class="flex items-start justify-between gap-3 px-4 pb-3 lg:table-cell lg:w-40 lg:py-4 lg:pr-5 lg:text-left lg:align-top"
          >
            <span class="text-xs text-slate-500 lg:hidden">Отгрузка</span>
            <span
              :class="
                cn('text-[13px] leading-snug', row.isMatched ? 'text-slate-600' : 'text-slate-500')
              "
            >
              {{ row.shippingText }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </UiCard>
</template>
