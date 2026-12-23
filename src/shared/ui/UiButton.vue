<script setup lang="ts">
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-style";

interface Props {
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: "button" | "submit" | "reset";
}

const props = withDefaults(defineProps<Props>(), {
  variant: "primary",
  size: "md",
  type: "button",
});
</script>

<template>
  <button :type="props.type" :class="buttonClasses(props.variant, props.size)">
    <slot />
  </button>
</template>
