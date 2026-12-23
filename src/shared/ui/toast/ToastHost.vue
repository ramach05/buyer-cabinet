<script setup lang="ts">
import { useToasts } from "./toast-store";

const toasts = useToasts();
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    aria-atomic="true"
    class="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 xl:bottom-4"
  >
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="pointer-events-auto max-w-md rounded-xl bg-slate-900/95 px-4 py-3 text-sm text-white shadow-lg animate-[toast-in_150ms_ease-out] motion-reduce:animate-none"
    >
      {{ toast.message }}
    </div>
  </div>
</template>
