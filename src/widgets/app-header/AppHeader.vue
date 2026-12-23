<script setup lang="ts">
import ScenarioSwitcher from "@/features/scenario-switcher/ui/ScenarioSwitcher.vue";
import UiIcon from "@/shared/ui/UiIcon.vue";
</script>

<template>
  <header class="z-30 border-b border-slate-200 bg-white/85 backdrop-blur sm:sticky sm:top-0">
    <div
      class="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:h-16 sm:flex-row sm:items-center sm:gap-3 sm:px-6 sm:py-0"
    >
      <div class="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          class="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white"
        >
          <UiIcon name="layers" class="size-5" />
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-slate-900">ООО «Учебный поставщик»</p>
          <p class="text-xs text-slate-500">Кабинет покупателя</p>
        </div>
      </div>
      <div class="sm:ml-auto">
        <ScenarioSwitcher />
      </div>
    </div>
  </header>
</template>
