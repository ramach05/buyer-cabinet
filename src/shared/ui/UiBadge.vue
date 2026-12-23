<script setup lang="ts">
import { cn } from "@/shared/lib/cn";

type BadgeTone = "neutral" | "progress" | "action" | "success" | "danger";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  progress: "bg-sky-50 text-sky-700 ring-sky-200",
  action: "bg-brand-50 text-brand-700 ring-brand-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  danger: "bg-rose-50 text-rose-700 ring-rose-200",
};

const DOTS: Record<BadgeTone, string> = {
  neutral: "bg-slate-400",
  progress: "bg-sky-500",
  action: "bg-brand-500",
  success: "bg-emerald-500",
  danger: "bg-rose-500",
};

interface Props {
  tone?: BadgeTone;
  withDot?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  tone: "neutral",
  withDot: true,
});
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        TONES[props.tone],
      )
    "
  >
    <span
      v-if="props.withDot"
      aria-hidden="true"
      :class="cn('size-1.5 rounded-full', DOTS[props.tone])"
    />
    <slot />
  </span>
</template>
