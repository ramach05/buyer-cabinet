<script setup lang="ts">
import { cn } from "@/shared/lib/cn";

interface Props {
  /** Доступное имя региона: на него опираются скринридеры и навигация по блокам. */
  label?: string | undefined;
  /** Плотная карточка для второстепенных блоков. */
  compact?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  compact: false,
});
</script>

<template>
  <section
    :aria-label="props.label"
    :class="
      cn(
        'rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)]',
        props.compact ? 'p-4' : 'p-5 sm:p-6',
      )
    "
  >
    <slot />
  </section>
</template>
