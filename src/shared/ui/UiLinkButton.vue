<script setup lang="ts">
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-style";

interface Props {
  href: string;
  download?: string | undefined;
  target?: "_blank" | "_self" | undefined;
  rel?: string | undefined;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const props = withDefaults(defineProps<Props>(), {
  download: undefined,
  target: undefined,
  rel: undefined,
  variant: "primary",
  size: "md",
});
</script>

<template>
  <a
    :href="props.href"
    :download="props.download"
    :target="props.target"
    :rel="props.rel"
    :class="buttonClasses(props.variant, props.size)"
  >
    <slot />
  </a>
</template>
