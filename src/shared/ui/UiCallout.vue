<script setup lang="ts">
import { cn } from "@/shared/lib/cn";
import UiIcon from "./UiIcon.vue";

type CalloutTone = "info" | "warning" | "success" | "danger";

const TONES: Record<CalloutTone, { box: string; icon: string }> = {
  info: { box: "bg-slate-50 text-slate-700 ring-slate-200", icon: "text-slate-500" },
  warning: { box: "bg-amber-50 text-amber-900 ring-amber-200", icon: "text-amber-600" },
  success: { box: "bg-emerald-50 text-emerald-900 ring-emerald-200", icon: "text-emerald-600" },
  danger: { box: "bg-rose-50 text-rose-900 ring-rose-200", icon: "text-rose-600" },
};

interface Props {
  tone?: CalloutTone;
  title?: string | undefined;
}

const props = withDefaults(defineProps<Props>(), {
  tone: "info",
  title: undefined,
});
</script>

<template>
  <div :class="cn('flex gap-3 rounded-xl p-3.5 text-sm ring-1 ring-inset', TONES[props.tone].box)">
    <span aria-hidden="true" :class="cn('mt-0.5 shrink-0', TONES[props.tone].icon)">
      <UiIcon
        :name="props.tone === 'warning' || props.tone === 'danger' ? 'alert' : 'info'"
        class="size-5"
      />
    </span>
    <div class="min-w-0 space-y-1">
      <p v-if="props.title !== undefined" class="font-medium">{{ props.title }}</p>
      <div class="text-[13px] leading-relaxed">
        <slot />
      </div>
    </div>
  </div>
</template>
