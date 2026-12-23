<script setup lang="ts">
import { computed } from "vue";

import { formatKopecks, type OrderView } from "@/entities/order";
import UiLinkButton from "@/shared/ui/UiLinkButton.vue";
import UiIcon from "@/shared/ui/UiIcon.vue";

interface Props {
  view: OrderView;
}

const props = defineProps<Props>();

const isVisible = computed(() => props.view.invoice.href !== null);
const href = computed(() => props.view.invoice.href ?? "");
const downloadName = computed(() => `invoice-${props.view.invoice.number}.pdf`);
const total = computed(() =>
  props.view.counts.matched > 0 ? formatKopecks(props.view.pricedTotalKopecks) : "—",
);
</script>

<template>
  <div
    v-if="isVisible"
    class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur xl:hidden"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[11px] text-slate-500">
          {{ view.isTotalFinal ? "Итог" : "Предварительный итог" }}
        </p>
        <p class="text-lg font-semibold tabular-nums text-slate-900">{{ total }}</p>
      </div>
      <UiLinkButton :href="href" :download="downloadName" size="sm" class="shrink-0">
        <UiIcon name="download" class="size-4" />
        Счёт PDF
      </UiLinkButton>
    </div>
  </div>
</template>
