<script setup lang="ts">
import { computed } from "vue";

import type { Payer } from "@/entities/order";
import UiCard from "@/shared/ui/UiCard.vue";

interface Props {
  payer: Payer;
}

const props = defineProps<Props>();

const fields = computed(() => [
  { label: "Организация", value: props.payer.name, mono: false },
  { label: "ИНН / КПП", value: `${props.payer.inn} / ${props.payer.kpp}`, mono: true },
  { label: "Адрес", value: props.payer.address, mono: false },
  { label: "E-mail", value: props.payer.email, mono: false },
]);
</script>

<template>
  <UiCard label="Плательщик" compact>
    <h2 class="text-sm font-semibold text-slate-900">Плательщик</h2>

    <dl class="mt-3 space-y-2 text-[13px]">
      <div
        v-for="field in fields"
        :key="field.label"
        class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"
      >
        <dt class="text-slate-500">{{ field.label }}</dt>
        <dd
          :class="field.mono ? 'font-mono text-[12px] text-slate-800' : 'text-right text-slate-800'"
        >
          {{ field.value }}
        </dd>
      </div>
    </dl>

    <p class="mt-3 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-500">
      {{ payer.note }}
    </p>
  </UiCard>
</template>
