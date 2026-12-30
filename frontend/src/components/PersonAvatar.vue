<script setup lang="ts">
// A person's initials in a circle, next to their name.
const props = defineProps<{ name: string }>();

const initials = props.name
  .split(" ")
  .map((word) => word[0])
  .join("");
</script>

<template>
  <span
    aria-hidden="true"
    class="grid size-8 shrink-0 place-content-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground"
  >
    {{ initials }}
  </span>
</template>
