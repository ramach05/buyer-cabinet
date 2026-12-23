<script setup lang="ts">
type IconName = "check" | "download" | "external" | "info" | "alert" | "layers";

interface Props {
  name: IconName;
}

const props = defineProps<Props>();
</script>

<template>
  <svg
    viewBox="0 0 20 20"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path v-if="props.name === 'check'" d="m5 10.5 3.2 3.2L15 6.5" />
    <path v-if="props.name === 'download'" d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 15.5h12" />
    <path
      v-if="props.name === 'external'"
      d="M11 4h5v5m0-5-6.5 6.5M15 12v3.5A1.5 1.5 0 0 1 13.5 17h-8A1.5 1.5 0 0 1 4 15.5v-8A1.5 1.5 0 0 1 5.5 6H9"
    />
    <circle v-if="props.name === 'info'" cx="10" cy="10" r="7.25" />
    <path v-if="props.name === 'info'" d="M10 9v4.5M10 6.75h.01" />
    <path v-if="props.name === 'alert'" d="M10 3.5 17 16H3L10 3.5Z" />
    <path v-if="props.name === 'alert'" d="M10 8.5v3.25M10 13.9h.01" />
    <path v-if="props.name === 'layers'" d="m10 3 7 3.5-7 3.5-7-3.5L10 3Z" />
    <path v-if="props.name === 'layers'" d="m3 10 7 3.5 7-3.5M3 13.5 10 17l7-3.5" />
  </svg>
</template>
