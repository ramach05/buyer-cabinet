<script setup lang="ts">
import { computed } from "vue";

import type { ButtonSize } from "@/shared/ui/button-style";
import UiIcon from "@/shared/ui/UiIcon.vue";
import UiLinkButton from "@/shared/ui/UiLinkButton.vue";

interface Props {
  href: string;
  invoiceNumber: string;
  size?: ButtonSize;
}

const props = withDefaults(defineProps<Props>(), {
  size: "md",
});

const downloadName = computed(() => `invoice-${props.invoiceNumber}.pdf`);
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <UiLinkButton :href="props.href" :download="downloadName" :size="props.size">
      <UiIcon name="download" class="size-4" />
      Скачать счёт PDF
    </UiLinkButton>
    <UiLinkButton :href="props.href" target="_blank" rel="noreferrer" variant="ghost" size="sm">
      <UiIcon name="external" class="size-4" />
      Открыть в браузере
    </UiLinkButton>
  </div>
</template>
